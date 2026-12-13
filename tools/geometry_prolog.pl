% Local data-only example for SWI-Prolog research agents.
:- use_module(library(process)).
:- use_module(library(http/json)).
:- use_module(library(readutil)).
geometry_call(In, Out, Request, Response) :-
    atom_json_dict(Line, Request, []),
    % atom_json_dict can emit whitespace; force one-line transport below.
    atom_json_dict(Compact, Request, [width(0)]),
    atom(Line), format(In, '~w~n', [Compact]), flush_output(In),
    read_line_to_string(Out, Reply),
    Reply \== end_of_file,
    atom_json_dict(Reply, Response, []),
    \+ get_dict(error, Response, _).
geometry_demo :-
    setup_call_cleanup(
      process_create(path(node), ['tools/geometry-lab.cjs'],
        [stdin(pipe(In)), stdout(pipe(Out)), process(Pid)]),
      call_with_time_limit(10, (
        geometry_call(In,Out,_{op:reset,configuration:_{geometry:"sedenion",seed:42,limit:16}},Initial),
        geometry_call(In,Out,_{op:step,action:"turn-15+"},Next),
        writeln(Initial),writeln(Next))),
      (close(In),close(Out),process_wait(Pid,_))).
