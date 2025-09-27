//======================FETCH AND CLEAN===========================
let oldAssignments = [] //the assignments saved to the .json
let newAssignments = [] //canvas fetched and cleaned 

newAssignments = currentAssignments.filter(currentAssignment => { return !oldAssignments[currentAssignment.ID] });
deleteAssignments = oldAssignments.filter(oldAssignment => { return !currentAssignment[oldAssignment.ID] });

//write newAssignments the json file

//======================UPDATE===========================



//=======UPDATE NOTION BOARD===========
//delete() archives the passed page on notion 
//update() moves the assignment based on a series of checks:


//for every deleteAssignments, index NotionBoard[deleteAssignment.ID], run delete()
//for every newAssignment, create a new page on the board, and 

//update() every assignment on the notion board 
//try catch propertys, if caught, do what should be done for it


NotionBoard.forEach()