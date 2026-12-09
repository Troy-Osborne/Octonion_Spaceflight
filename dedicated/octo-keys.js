/* Physical digit codes work with Shift even on non-US layouts. */
(function(root){'use strict';
function create(){
  let axis=0,sign=1;
  return {clear(){axis=0;sign=1;},value(){return axis?{kind:'octonion',axis,sign}:null;},
    event(e,down){
      const m=/^(?:Digit|Numpad)([1-7])$/.exec(e.code||'');
      if(!e.shiftKey){const had=!!axis;axis=0;return had&&!!m;}
      if(m){
        if(down){if(!e.repeat||!axis)axis=+m[1];}
        else if(axis===+m[1])axis=0;
        sign=e.altKey||e.ctrlKey?-1:1;return true;
      }
      if(axis){sign=e.altKey||e.ctrlKey?-1:1;}
      return false;
    }};
}
const api={create};if(typeof module!=='undefined')module.exports=api;else root.OctoKeys=api;
})(globalThis);
