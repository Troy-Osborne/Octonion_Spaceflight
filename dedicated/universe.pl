:- use_module(library(apply)).
:- use_module(library(http/json)).
:- use_module(library(lists)).
:- use_module(library(random)).
:- initialization(main, main).

% Archived survey readings and the facilities later recorded by an expedition.
survey(ice, quiet,  garden).
survey(ice, bright, garden).
survey(ice, pulsing,garden).
survey(reef,quiet,  nursery).
survey(reef,bright, nursery).
survey(reef,pulsing,nursery).
survey(rock,quiet,  foundry).
survey(rock,bright, foundry).
survey(rock,pulsing,archive).
survey(glass,quiet, archive).
survey(glass,bright,archive).
survey(glass,pulsing,archive).

:- dynamic discovery/2.
evidence(M,F) :- survey(M,_,F).
evidence(M,F) :- discovery(M,F).

% Enumerate hypotheses from observations, rank by empirical support and
% include contrary examples in the prediction reported to the visitor.
predict(M, Facility, Hits, Total) :-
    findall(F,evidence(M,F),Examples), length(Examples,Total),
    sort(Examples,Types),
    findall(N-F,(member(F,Types),include(==(F),Examples,Matches),length(Matches,N)),Counts),
    keysort(Counts,Ranked), last(Ranked,Hits-Facility).

port(I,D) :-
    random_member(Material,[ice,reef,rock,glass]),
    random_member(Prefix,['Lumen','Vesper','Aster','Sable','Iris','Orison']),
    predict(Material,Facility,Hits,Total),
    format(atom(Name),'~w Haven ~d',[Prefix,I]),
    format(atom(Id),'haven-~d',[I]),
    Band is 1 + I // 6, Radius is 2.5*Band,
    findall(X,(between(0,7,Axis),random_between(-100,100,V),
                   (Axis=:=0 -> X is -8+Radius*V/100 ; X is Radius*V/100)),P),
    random_between(1,5,Roll),
    (Roll=:=1 -> random_member(Actual,[garden,nursery,foundry,archive]);Actual=Facility),
    random_member(Steward,['Tavi','Orra','Kes','Mirren','Sola','Eno']),
    random_member(Event,['tending a drifting seed bank','mapping a folded corridor','trading comet ice','repairing a survey skiff','sheltering migrating lightforms']),
    random_permutation([0,1,2,3,4,5,6,7],Axes),
    random_between(2,5,Winding),random_between(1,5,Lobes),
    D=_{axes:Axes,winding:Winding,lobes:Lobes,actual:Actual,steward:Steward,event:Event,id:Id,name:Name,p:P,kind:station,r:0.20,color:'#8bdccd',
        material:Material,facility:Facility,support:Hits,total:Total,sector:Band}.

main :- current_prolog_flag(argv,Args),run(Args).
run([learn]) :- !, json_read_dict(current_input,Rows,[value_string_as(atom)]),
    forall(member(R,Rows),assertz(discovery(R.material,R.actual))),
    findall(_{material:M,facility:F,support:H,total:T},
            (member(M,[ice,reef,rock,glass]),predict(M,F,H,T)),Models),
    json_write_dict(current_output,Models).
run([SeedText]) :-
    atom_number(SeedText,Seed),set_random(seed(Seed)),
    findall(D,(between(1,48,I),port(I,D)),Ports),json_write_dict(current_output,Ports).
