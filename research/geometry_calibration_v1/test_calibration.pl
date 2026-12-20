:- use_module(calibration_facts).
:- begin_tests(calibration).
test(eight_modes) :- findall(M,mode(M,_,_,_),Ms),sort(Ms,S),length(S,8).
test(bilinear_observation_counts) :- forall((mode(M,N,_,_),table_result(M,P,_,true,_,R)),(P =:= N*N,R =< N)).
test(distinct_controls) :- mode('octonion',8,'octonion','native'),mode('euclidean-8',8,'octonion','plane').
test(witness_scope) :- forall(zero_witness(M,A,B),(table_result(M,_,_,_,witness_found,_),mode(M,N,_,_),length(A,N),length(B,N),once((member(X,A),X =\= 0)),once((member(Y,B),Y =\= 0)))).
test(baseline_counts) :- findall(1,episode(baseline,_,teacher,_,true,_),A),length(A,20),\+ episode(baseline,_,learned,_,true,_),\+ episode(baseline,_,neutral,_,true,_).
test(measured_panel) :- findall(1,episode(actuator,_,learned,_,true,_),A),length(A,20),forall(episode(actuator,M,learned,S,R,O),episode(actuator,M,teacher,S,R,O)).
test(split_panel) :- findall(1,split_episode(_,_,true,_,_,_,_,_),A),length(A,12),findall(1,split_episode(_,_,_,_,_,_,true,_),B),length(B,3),forall(split_episode(_,_,_,_,_,Q,_,_),Q>0).
:- end_tests(calibration).
