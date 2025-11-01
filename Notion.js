/* Notion.js:
 -> create,update,delete HW pages
 -> easy database creation and management
 */
import dotenv from 'dotenv';
import { Client } from "@notionhq/client";
dotenv.config();

const notion = new Client({ auth: process.env.notionKey });
const DATABASE_ID = process.env.DATABASE_ID
const CLASS_EMOJI = {
  [108014] : "🎓", // tutorial
  [106853] : "📐", // math
}



async function _createHWPage(newHW) {
  
  /* sanity check */
    if (!(newHW.due_at && newHW.name && newHW.html_url) ) {
      console.log(newHW.name)
      console.log("Assignment failed sanity check")
      return null;
    }
    
  /**/
  const response = await notion.pages.create({  
    parent: { DATABASE_ID: DATABASE_ID },
    icon: {
      type: "emoji",
      emoji : CLASS_EMOJI[newHW.course_id]
    },
    properties: {
      Name: {title: [{text: { content: newHW.name }}]},
      Due: {date: {start: newHW.due_at,}},// is there a way to make this optional?
      Grade:  { rich_text: [{ text: { content: `${newHW.points_possible?? "null"}/${newHW.score ?? "-"}` } }] },
      URL: {url: newHW.html_url },
      Status: {status:  {name: _HWStatus(newHW)}}, //it always starts Incomplete
      lockstate: {multi_select: [{ name: newHW.locked_for_user ? "locked" : "unlocked" },]}
    }
  });
  console.log(response.id)
  return response.id;
}
function _HWStatus(ASSIGNMENT){ /* Helper */
  let status = "Incomplete"
  if (ASSIGNMENT.turnedIn){
    status = "Turned In"
  }
  
  if (ASSIGNMENT.graded) {
    status = "Completed"
  }
  return status;
}

async function _updateHWPage(changedHW) {
  /* sanity check
    if (!(changedHW.due_at && changedHW.name && changedHW.html_url) ) {
      console.log(changedHW.name)
      console.log("Assignment failed sanity check")
      return null;
    }
    
  */
 console.log(changedHW)
  await notion.pages.update({
      page_id: changedHW.page_id,
      properties: {
        Name: {title: [{text: { content: changedHW.name }}]},
        Due: {date: {start: changedHW.due_at,}},// is there a way to make this optional?
        Grade:  { rich_text: [{ text: { content: `${changedHW.points_possible?? "null"}/${changedHW.score ?? "-"}` } }] },
        URL: {url: changedHW.html_url },
        Status: {status:  {name: _HWStatus(changedHW)}}, //it always starts Incomplete
        lockstate: {multi_select: [{ name: changedHW.locked_for_user ? "locked" : "unlocked" },]}
  
      }
  });
  
}

async function _archiveHWPage(oldHW) {

  await notion.pages.update({
    page_id: oldHW.page_id,
    archived: true
  });
  
}



export async function updateHWPages(allChangedHW) {
  console.log("//UPDATE OLD PAGES: " + Object.keys(allChangedHW).length.toString())
  for (const changedID in allChangedHW) {
    console.log("updateing changed page : " + allChangedHW[changedID].name)
    await _updateHWPage(allChangedHW[changedID])
  }
}
export async function archiveHWPages(allOldHW){
  console.log("//ARCHIVE OLD PAGES: " + Object.keys(allOldHW).length.toString())
  for (const oldID in allOldHW) {
    if (allOldHW[oldID]) {
    console.log("archiveing old page : " + allOldHW[oldID].name)
    await _archiveHWPage(allOldHW[oldID])
    }else{
      console.log("failed to archive page:")
      console.log(allOldHW[oldID])
    }
  }
}
export async function createHWPages(allNewHW){
  console.log("//CREATEING NEW PAGES: " + Object.keys(allNewHW).length.toString())
  for (const newID in allNewHW){
    let page_id = await _createHWPage(allNewHW[newID]);
    if (page_id != null) {
      allNewHW[newID].page_id = page_id
    }
  }

  return allNewHW;
}



