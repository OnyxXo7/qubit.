
let gravity = -4.9
let windStrength = 10
function simulation(t){ // t is time
    let initPos = 100
    let initvel = 10

    let Height = gravity*(t**2) + initvel*t + initPos + windStrength*(Math.sin(0.5*t))
    if (Height<= 0){
        let bounce = (Height* -1)/2
        Height = Height + bounce
    }

    return Height
}

let TimeLapsed = 0
setInterval(() => {
    let printString = `${simulation(TimeLapsed)}` 
    if (TimeLapsed === 0){ console.log('INITIAL THROW!');}
    if (simulation(TimeLapsed) < 0) {printString = printString + " FALLING!";}
    console.log(printString);
    TimeLapsed += 1
    
},200);