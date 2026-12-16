(function(){
"use strict";

const slides = Array.from(
document.querySelectorAll(".nx17-slide")
);

const button = document.getElementById("nx17-play");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

let running = !reduced.matches;
let position = 0;
let timer = null;

function language(){
const lang = document.documentElement.lang;
return ["fr","en","ar"].includes(lang)?lang:"fr";
}

function translate(){
const lang=language();

document.querySelectorAll("[data-nx17-fr]").forEach(el=>{
el.textContent=el.getAttribute("data-nx17-"+lang)
||el.getAttribute("data-nx17-fr");
});

if(button){
const labels={
fr:["Lecture","Pause"],
en:["Play","Pause"],
ar:["تشغيل","إيقاف"]
};
button.textContent=labels[lang][running?1:0];
button.setAttribute("aria-pressed",String(running));
}
}

function showNext(){
if(!running || document.hidden || slides.length<2)return;

slides[position].hidden=true;
position=(position+1)%slides.length;
slides[position].hidden=false;
}

function refresh(){
clearInterval(timer);

if(running && slides.length>1){
timer=setInterval(showNext,4000);
}

translate();
}

if(button){
button.addEventListener("click",()=>{
running=!running;
refresh();
});

if(reduced.addEventListener){
reduced.addEventListener("change",event=>{
if(event.matches){
running=false;
refresh();
}
});
}
}

new MutationObserver(translate).observe(
document.documentElement,
{attributes:true,attributeFilter:["lang"]}
);

refresh();
})();