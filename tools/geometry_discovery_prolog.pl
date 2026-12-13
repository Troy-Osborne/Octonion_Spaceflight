% Local SWI-Prolog data-only measurement demo.
:- use_module(library(process)).
:- use_module(library(http/json)).
:- use_module(library(readutil)).
:- use_module(library(time)).
probe_call(In,Out,Q,R) :-
    atom_json_dict(Line,Q,[width(0)]),
    format(In,'~w~n',[Line]),flush_output(In),
    read_line_to_string(Out,S),S \== end_of_file,
    atom_string(A,S),atom_json_dict(A,R,[]),\+get_dict(error,R,_).
discovery_demo :-
    setup_call_cleanup(
        process_create(path(node),['tools/geometry-lab.cjs'],
          [stdin(pipe(In)),stdout(pipe(Out)),process(Pid)]),
        call_with_time_limit(15,(
          probe_call(In,Out,_{op:probe_reset,configuration:_{geometry:"split-quaternion",seed:42,budget:16,blind:true}},D),
          probe_call(In,Out,_{op:probe_product,a:[0,1,0,0],b:[0,1,0,0]},R),
          writeln(D),writeln(R))),
        (close(In),close(Out),catch(process_kill(Pid,term),_,true),process_wait(Pid,_))).
