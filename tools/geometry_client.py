"""Small stdlib client for the local geometry JSONL protocol.
Only run a reviewed Octonion checkout. No network or multiplayer credentials.
"""
from __future__ import annotations
import json
from pathlib import Path
import queue
import subprocess
import threading
import math

class GeometryClient:
    def __init__(self, root=None, timeout=5.0):
        self.root = Path(root or Path(__file__).resolve().parents[1]).resolve()
        if not 0 < timeout <= 30:
            raise ValueError("invalid timeout")
        self.timeout = timeout
        self._process = None

    def __enter__(self):
        if self._process is not None:
            raise RuntimeError("already open")
        self._process = subprocess.Popen(
            ["node", "tools/geometry-lab.cjs"], cwd=self.root,
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
            text=True, encoding="utf-8", bufsize=1)
        self._queue = queue.Queue(maxsize=2)
        process, responses = self._process, self._queue
        def reader():
            try:
                while True:
                    line = process.stdout.readline(262145)
                    if not line or len(line) > 262144 or not line.endswith("\n"):
                        responses.put_nowait(None)
                        return
                    responses.put_nowait(line)
            except (OSError, ValueError, queue.Full):
                return
        self._reader = threading.Thread(target=reader, daemon=True)
        self._reader.start()
        return self

    def close(self):
        if self._process is not None:
            p, self._process = self._process, None
            if p.poll() is None:
                p.kill()
            p.wait(timeout=5)
            p.stdin.close()
            self._reader.join(timeout=2)
            p.stdout.close()

    def __exit__(self, *exc):
        self.close()

    def request(self, op, **kw):
        if self._process is None:
            raise RuntimeError("use a with block")
        raw = json.dumps(dict(op=op, **kw), separators=(",", ":"), allow_nan=False)
        if len(raw) > 8192:
            raise ValueError("request too large")
        try:
            self._process.stdin.write(raw + "\n")
            self._process.stdin.flush()
            line = self._queue.get(timeout=self.timeout)
            if line is None:
                raise RuntimeError("geometry process ended")
            response = json.loads(line, parse_constant=lambda s: (_ for _ in ()).throw(ValueError(s)))
        except (OSError, queue.Empty, ValueError, RuntimeError) as exc:
            self.close()
            raise RuntimeError("geometry transport failed") from exc
        if type(response) is not dict:
            self.close()
            raise RuntimeError("invalid response")
        if "error" in response:
            raise ValueError(response["error"])
        return response

    def describe(self):
        return self.request("describe")

    def reset(self, geometry="octonion", seed=42, limit=512, steering="native", task="navigate"):
        modes = {m["id"]: m for m in self.describe()["modes"]}
        if geometry not in modes:
            raise ValueError("unknown geometry")
        self.mode = modes[geometry]
        self.configuration = dict(geometry=geometry, seed=seed, limit=limit, steering=steering, task=task)
        o = self.request("reset", configuration=self.configuration)
        self._step = 0
        return self._check(o)

    def _check(self, o):
        n = self.mode["dimension"]
        if (o.get("schema") != "octo.geometry.observation/1" or
            o.get("geometry") != self.mode["id"] or o.get("step") != self._step or
            any(o.get(k)!=v for k,v in self.configuration.items() if k!="limit")):
            raise RuntimeError("episode identity mismatch")
        def finite(v):
            return type(v) in (int, float) and math.isfinite(v)
        for key in ("position","heading","target","delta"):
            if type(o.get(key)) is not list or len(o[key]) != n or not all(finite(v) for v in o[key]):
                raise RuntimeError("invalid vector: " + key)
        if not all(finite(o.get(k)) for k in ("distance","speed","quadratic","heading_alignment")):
            raise RuntimeError("invalid scalar")
        if (type(o.get("done")) is not bool or type(o.get("success")) is not bool
            or not 0 <= o["speed"] <= 3.000001
            or abs(math.hypot(*o["heading"])-1)>1e-6
            or abs(math.hypot(*o["delta"])-o["distance"])>1e-6):
            raise RuntimeError("invalid state")
        return o

    @property
    def actions(self):
        return tuple(self.mode["actions"])

    def step(self, action):
        if type(action) is int:
            if not 0 <= action < len(self.actions):
                raise ValueError("invalid action index")
            action = self.actions[action]
        if action not in self.actions:
            raise ValueError("action not in mode manifest")
        o = self.request("step", action=action)
        self._step += 1
        o = self._check(o)
        if type(o.get("reward")) not in (int,float) or not math.isfinite(o["reward"]):
            raise RuntimeError("invalid reward")
        return o

    def world(self):
        return self.request("world")

    def probe_reset(self, geometry, seed=42, budget=1024, blind=False, steering="native"):
        """Independent instrument; no change to active flight episode."""
        return self.request("probe_reset", configuration=dict(geometry=geometry, seed=seed,
            budget=budget, blind=blind, steering=steering))

    def probe_describe(self):
        return self.request("probe_describe")

    def probe_product(self, a, b):
        return self.request("probe_product", a=list(a), b=list(b))

    def probe_turn(self, heading, action):
        return self.request("probe_turn", heading=list(heading), action=action)

def policy_inputs(o):
    """Version 1: variable length (2n+5), normalized, explicit ordering."""
    d=max(o["distance"],1e-12)
    return [*o["heading"], *(v/d for v in o["delta"]),
            min(o["distance"]/8,1), o["speed"]/3, o["heading_alignment"],
            max(-1,min(1,(o["distance"]-.18)*4)),
            max(-1,min(1,(o["distance"]-.18-o["speed"]**2/6-.2*o["speed"])*4))]

def run_episode(client, policy, **configuration):
    """Policy receives numeric inputs, observation and ordered actions.
    Return index or action string. Does not train, upload or grant authority.
    """
    o=client.reset(**configuration)
    trace=[]
    while not o["done"]:
        a=policy(policy_inputs(o),o,client.actions)
        if type(a) is int:
            if not 0<=a<len(client.actions):
                raise ValueError("invalid action index")
            a=client.actions[a]
        after=client.step(a)
        trace.append(dict(observation=o,action=a,next_observation=after))
        o=after
    return dict(schema="octo.geometry.policy_episode/1",configuration=client.configuration.copy(),
                actions=list(client.actions),success=o["success"],final_distance=o["distance"],trace=trace)

if __name__=="__main__":
    with GeometryClient() as client:
        for m in client.describe()["modes"]:
            o=client.reset(m["id"],limit=3)
            o=client.step("turn-1+")
            print(m["id"],len(policy_inputs(o)),len(client.actions),o["distance"])
