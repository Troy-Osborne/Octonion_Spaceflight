:- use_module(library(http/json)).
:- initialization(main, main).

% A bounded preset planner. It emits data, never executable game scripts.
% Inputs are a seed and a design goal, not arbitrary Prolog terms.
preset(balanced, 0.46, 3).
preset(wetland, 0.65, 2).
preset(industrial, 0.28, 4).
suits(conservation, wetland).
suits(logistics, industrial).
suits(exploration, balanced).

main :-
    current_prolog_flag(argv, [SeedText, Goal]),
    atom_number(SeedText, Seed),
    integer(Seed), between(0, 999999999, Seed),
    suits(Goal, Preset), preset(Preset, Wet, Density),
    Delta is ((Seed mod 7)-3)/100,
    Wetness is max(0.2, min(0.72, Wet+Delta)),
    json_write_dict(current_output, _{version:1,seed:Seed,preset:Preset,wetness:Wetness,density:Density}), nl.
