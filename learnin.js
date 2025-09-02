let myName = "osseven";
let message = "hello, im new to js!";
//list
let list = [10,2,40,6]

//array
let guy = {
    name:"Wren",
    age:20
}

function saySomething(name,msg){
    if (name && msg) {
        console.log( "<"+name+">:" + msg)
    }
}

saySomething("osseven"," woah, js wrote in js")