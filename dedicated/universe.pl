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

% The original 48 havens retain their seed sequence and IDs.
% A symbolic role determines the manifold recipe, not its projected appearance.
wonder_role(0,archive,trefoil_station,rock,'Braided Commonwealth').
wonder_role(1,garden,trefoil_world,ice,'Woven Planet').
wonder_role(2,nursery,hopf_harbour,reef,'Linked Harbour').
wonder_role(3,archive,hypermoon,glass,'Quaternionic Moon').
wonder_port(I,D) :-
    Role is (I-1) mod 4,
    wonder_role(Role,Actual,Family,Material,Title),
    J is I+48, port(J,Base),
    predict(Material,Facility,Hits,Total),
    Batch is 1+(I-1)//8, Sector is Batch+1,
    X is -8-8*((I-1) mod 4),
    Y is 8*(((I-1)//4) mod 3)-8,
    Z is 6+8*((I-1)//12),
    Base.p=[_,_,_,A,B,C,E,F],
    P=[X,Y,Z,A/10,B/10,C/10,E/10,F/10],
    maplist(eval_number,P,Position),
    format(atom(Id),'wonder-~d',[I]),
    format(atom(Name),'~w ~d',[Title,I]),
    random_between(80,110,Scale100), Scale is Scale100/100,
    W=_{family:Family,scale:Scale,axes:Base.axes,batch:Batch,version:1},
    D=Base.put(_{id:Id,name:Name,p:Position,material:Material,actual:Actual,
       facility:Facility,support:Hits,total:Total,sector:Sector,wonder:W,
       r:0.12,color:'#e6bc86'}).
eval_number(X,Y) :- Y is X.

main :- current_prolog_flag(argv,Args),run(Args).
run([learn]) :- !, json_read_dict(current_input,Rows,[value_string_as(atom)]),
    forall(member(R,Rows),assertz(discovery(R.material,R.actual))),
    findall(_{material:M,facility:F,support:H,total:T},
            (member(M,[ice,reef,rock,glass]),predict(M,F,H,T)),Models),
    json_write_dict(current_output,Models).
run([SeedText]) :-
    atom_number(SeedText,Seed),set_random(seed(Seed)),
    findall(D,(between(1,48,I),port(I,D)),Havens),
    findall(W,(between(1,24,I),wonder_port(I,W)),Wonders),
    append(Havens,Wonders,Ports),json_write_dict(current_output,Ports).
