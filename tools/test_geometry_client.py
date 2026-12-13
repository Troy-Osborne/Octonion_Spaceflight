import unittest
from geometry_client import GeometryClient,run_episode,policy_inputs
class ClientTest(unittest.TestCase):
    def test_all_modes(self):
        with GeometryClient() as c:
            for m in c.describe()["modes"]:
                o=c.reset(m["id"],seed=1,limit=3)
                self.assertEqual(len(policy_inputs(o)),2*m["dimension"]+5)
                self.assertEqual(len(c.actions),2*m["dimension"]+1)
                self.assertEqual(len(c.world()["contacts"]),2*m["dimension"]+1)
                with self.assertRaises(ValueError):c.step(-1)
                for _ in range(3):o=c.step("coast")
                self.assertTrue(o["done"])
                self.assertEqual(o["step"],3)
    def test_policy_trace(self):
        with GeometryClient() as c:
            r=run_episode(c,lambda inputs,o,actions:1,geometry="sedenion",limit=4)
            self.assertEqual(len(r["trace"]),4)
            self.assertEqual(r["trace"][0]["action"],"thrust")
if __name__=="__main__":unittest.main()
