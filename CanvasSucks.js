/* Dependencies */
import * as Canvas from './Canvas.js';
import * as Notion from './Notion.js';



/* init */
async function CanvasSucksbutt() {
    /*Filter Variables*/
    let allSavedHW = Canvas.readHWjson(); 
    let allFetchedHW = await Canvas.FetchFilterAllHW();
    /*Action Filtering*/
    let allChangedHW = Canvas.changedHWFilter(allSavedHW,allFetchedHW); //will contain page_id
    let allNewHW = Canvas.newHWFilter(allSavedHW,allFetchedHW); //will create page_id before saving
    let allOldHW = Canvas.oldHWFilter(allSavedHW,allFetchedHW); //will contiain page_id
    /*Notion Actions*/
    console.log("allSavedHW: " + Object.keys(allSavedHW).length.toString());
    console.log("allNewHW: " + Object.keys(allNewHW).length.toString());
    console.log("allChangedHW: " + Object.keys(allChangedHW).length.toString());
    console.log("allOldHW: " + Object.keys(allNewHW).length.toString());
    await Notion.updateHWPages(allChangedHW) // for every changed page, updatePage()
    await Notion.archiveHWPages(allOldHW) // for every oldPage, deletePage()
    allNewHW = await Notion.createHWPages(allNewHW) //overwrite allNewHW with a new page_id
    
    Canvas.updateHWjson(allSavedHW,allNewHW,allChangedHW,allOldHW) //for loop overwriting the oldSave

}
CanvasSucksbutt();
setInterval(CanvasSucksbutt, 1000 * 60 * 60);