:- use_module(library(http/json)).
:- use_module(library(apply)).
:- initialization(main, main).
% Versioned deterministic hash; no random state or dynamic database.
mix(V,H,N) :- N is (H*48271+V+2147483647) mod 2147483647.
cell_recipe(Seed, Row, D) :-
    Cell=Row.cell, length(Cell,8), maplist(integer,Cell),
    Row.count=:=0,
    foldl(mix,Cell,Seed,H),
    (0 is H mod 2 -> Family=quaternion ; Family=octonion),
    maplist(center,Cell,P),
    Offset is ((H mod 17)-8)/20,
    D=_{cell:Cell,p:P,fractal:_{version:1,family:Family,offset:Offset,iterations:24}}.
center(I,X) :- X is 12*I+6.
main :-
    json_read_dict(current_input,Q),
    integer(Q.seed), between(0,999999999,Q.seed),
    length(Q.cells,N), N=<17,
    findall(D,(member(Row,Q.cells),cell_recipe(Q.seed,Row,D)),Ds),
    json_write_dict(current_output,Ds).
