


import { Client, GatewayIntentBits, ActionRowBuilder, ButtonBuilder, ButtonStyle,Partials  } from 'discord.js';
import dotenv from 'dotenv';

dotenv.config();
const schoolDomain = process.env.schoolDomain 
const botToken = process.env.botToken
const canvasAUTH = process.env.canvasAUTH
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel],
});


let ossevenchannel;
client.once('ready', async () => {
ossevenchannel = await client.channels.fetch('1400178700804292783');

  console.log(`Logged in as ${client.user.tag}!`);
});

let DmChooseing = false;
let DMingUser = null;
client.on('messageCreate', async (message) => {
  if (message.author.bot) {return};
    console.log(message.author.username+":"+message.content)
  if (message.content === "!buttons") {
    if (message.author.username === "osseven"){
        const button = new ButtonBuilder()
      .setCustomId('myButton')
      .setLabel('How to trick a monkey')          
      .setStyle(ButtonStyle.Secondary);
    const row = new ActionRowBuilder().addComponents(button);
    await message.channel.send({content:"cool command you got there.",components:[row]});

    }else{
        await message.channel.send("nice try " + message.author.username +", cool commands are for osseven only :pray:");
    }
    //osseven qubit control
  }
    if ((message.author.username === "osseven") && (message.guild === null)) {//osseven's dm's
        if (DmChooseing) {
        try {
            DMingUser = await client.users.fetch(message.content); // Replace with actual user ID
            message.reply("we in cuhhh.")
        } catch (error) {
            message.reply("bru... someone in like a server im in cuh :pray: (must be userid)")
        }
            DmChooseing = false;
        }
        

        if (message.content == "!OpenDm") {
            message.reply("who we trollin cuh :pray:")
            DmChooseing = true;
        }

        if (DMingUser) {
            DMingUser.send(message.content)
        }
    
    } 
    if ((message.author.username == "osseven") && (message.content === "!_FetchCourses")){
        
    }

//get courses command

});

client.on('interactionCreate', async interaction => {
    
    if(!interaction.isButton()) return;
    if (interaction.customId === 'myButton') {
        const lifetime = 30
        let roast = await interaction.channel.send("yo," + interaction.user.username + ". lock in bru.")
        let trickery = await roast.reply("redeem yourself (dont look at embed! js click link quick!): https://www.youtube.com/watch?v=xvFZjo5PgG0")
        await interaction.deferUpdate();
        const deleteMessage = await interaction.channel.send("> this message will delete in " + lifetime + " sec")
        setTimeout(async() => {
            interaction.message.delete()
            deleteMessage.delete()
            roast.delete()
            trickery.delete()
        },(lifetime*1000))
    }
});

//become the bot. waits for dm from osseven, sends that message.content to chosen channel 
client.login(botToken);