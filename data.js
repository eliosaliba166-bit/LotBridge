export const initial = {
  day: "2027-01-08",
  lots: [
    {id:"L-104",name:"Rolled oats",category:"Grains",cases:48,expires:"2027-03-12",evidence:"verified",packaging:"intact",recall:"clear",crossContact:"documented",crossContactAllergens:[],source:"Intake record IR-104",allergens:["gluten"]},
    {id:"L-105",name:"Red lentils",category:"Pulses",cases:36,expires:"2027-04-22",evidence:"verified",packaging:"intact",recall:"clear",crossContact:"documented",crossContactAllergens:[],source:"Intake record IR-105",allergens:[]},
    {id:"L-106",name:"Rice bags",category:"Grains",cases:28,expires:"2027-02-02",evidence:"verified",packaging:"intact",recall:"clear",crossContact:"documented",crossContactAllergens:[],source:"Intake record IR-106",allergens:[]},
    {id:"L-107",name:"Chickpeas",category:"Pulses",cases:24,expires:"2027-05-10",evidence:"pending",packaging:"intact",recall:"clear",crossContact:"documented",crossContactAllergens:[],source:"Awaiting intake review",allergens:[]}
  ],
  needs:[
    {id:"R-01",name:"Harbor Pantry",category:"Grains",cases:40,minDays:21,transit:2,avoid:[],priority:3},
    {id:"R-02",name:"Eastside Kitchen",category:"Pulses",cases:30,minDays:30,transit:3,avoid:[],priority:2},
    {id:"R-03",name:"Community Shelf",category:"Any",cases:44,minDays:14,transit:1,avoid:["gluten"],closedWeekdays:[0],priority:2}
  ]
};
export const clone = x => JSON.parse(JSON.stringify(x));

