// The keyboard and score renderer share the same spectra.
function spectrum(k,y=0){
 switch(k){
 case 0:return [1,1.49,2.71+y,4.14,5.42]
 case 1:return [0,1,.08,.62,.06,.32,.025,.15,.01,.07]
 case 2:return [1,2,3,4,5,6,7]
 case 5:return [1,2.003,3.98]
 case 6:return [0,1,.73,.45,.28,.32,.19,.16,.12,.11,.08,.1,.07,.06,.05,.04,.03]
 }
}
