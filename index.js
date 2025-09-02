const { Client, GatewayIntentBits, ActionRowBuilder, ButtonBuilder, ButtonStyle,Partials  } = require('discord.js');
require('dotenv').config();
const schoolDomain = process.env.schoolDomain 
const botToken = process.env.botToken
const apiKey = process.env.apiKey
// getCourses.js
const fetch = require('node-fetch').default;

// ⛳ Replace these with your actual values:

async function getAssignments() {
        console.log(fetch)
    const url = `${schoolDomain}/api/v1/courses/108014/assignments`;

  try {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${apiKey}`
      }
    });

    const text = await res.text(); // Read text for debug purposes

    if (!res.ok) {
      console.error(`❌ HTTP ${res.status}`);
      console.error(text);
      return;
    }
    
    const data = JSON.parse(text);

    if (!Array.isArray(data) || data.length === 0) {
      console.log("⚠️ No courses returned. Are you enrolled in any?");
      return;
    }
    
    let AllAssignments = "📚 Your Assignments:\n"
    data.forEach(item => {
      AllAssignments += `- ${item.name || '(no name)'} (due: ${item.due_at || 'N/A'})\n`;
    });
    return AllAssignments

  } catch (err) {
    console.error("❌ Error:", err.message);
  }
}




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

client.on('messageCreate', async (message) => {
  if (message.author.bot) {return};
    console.log(message.author.username+ ":" + message.content)
    //create button command
  if (message.content === "!button") {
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
    if ((message.author.username === "osseven") && (message.guild === null)) {
        console.log("osseven sent a message");
        await ossevenchannel.send(message.content);
    
    }
//get courses command
 if (message.content === "!getAssignments") {
    console.log("attempted get course");
    
    let getAllAssignments = await getAssignments();
    message.reply(getAllAssignments);
}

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