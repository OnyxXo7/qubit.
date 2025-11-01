/* Canvas.js:
 -> errrm... i need to work on w this is
 -> 
 */

import fs from 'fs';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import ora from 'ora';
import { AssertionError } from 'assert';
dotenv.config();



function _blue(string) {
return `\x1b[34m${string}\x1b[0m`
}

function _jread(filename){
    let jsonstr = fs.readFileSync(`./${filename}`, "utf-8");
    let data = JSON.parse(jsonstr);
    return data;
}

function _jwrite(filename,data){
    let string = JSON.stringify(data,null,2);
    fs.writeFileSync(filename,string,'utf8');
}

async function _FetchOnCanvas(url) {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${process.env.canvasAUTH}`,
    },
  });
  if (!response.ok) {
    console.log(`failed to execute fetch -> ${response.status}: ${response.statusText}`);
  }
  return response.json();
}

async function _FetchCourses() {
  return await _FetchOnCanvas(`https://${process.env.schoolDomain}/api/v1/courses?per_page=100`);
}

async function _GetSubmissionObject(course_id,AssignmentID) {
  const submissionObject = await _FetchOnCanvas(`https://${process.env.schoolDomain}/api/v1/courses/${course_id}/assignments/${AssignmentID}/submissions/self`)
  return submissionObject
}
//filter should be a sperate function for assignments
async function _FetchFilterCourseHW(course_id) {
  const thisCourse = await _FetchOnCanvas(`https://${process.env.schoolDomain}/api/v1/courses/${course_id}`);
  //get all uncleaned assignments for this course
  console.log(`==== ${thisCourse.name} ====`)
  let fetching = ora(`/Fetching...`).start();
  const uncleanedCourseAssignments = await _FetchOnCanvas(`https://${process.env.schoolDomain}/api/v1/courses/${course_id}/assignments?per_page=100`);
  fetching.succeed();
  let cleaning = ora(`/cleaning...`).start();

  //in fetching the course assignments i also clean,
  //it might be better to use clean a wrapper. (later)
  const now = new Date();
  const future = new Date(now);
  const past = new Date(now);
  future.setDate(now.getDate() + 30);
  past.setDate(now.getDate() - 7)


  let cleanedCourseAssginments = []
  
    for (const index in uncleanedCourseAssignments) {


      //get the current uncleaned assignment
      let Assignment = uncleanedCourseAssignments[index];
      //get the score and graded property from the submission object
      let SubmissionObject = await _GetSubmissionObject(thisCourse.id,Assignment.id)
      let assignmentScore = SubmissionObject.entered_score
      let isGraded 
      
      if (SubmissionObject.workflow_state === 'graded') {
        isGraded = true
      } else {
        isGraded = false
      }

    
      let DueDate = new Date(Assignment.due_at);
      if (Assignment.due_at != null && (DueDate > past && DueDate < future)){ //if within rage
      //create id Assignment pairs for this object
        
       
        cleanedCourseAssginments[Assignment.id] = {
          id : Assignment.id,
          name : Assignment.name,
          course_name : thisCourse.name,
          course_id : thisCourse.id,
          turnedIn : SubmissionObject.attempt >= 1,
          graded : isGraded,
          score : assignmentScore,
          points_possible: Assignment.points_possible,
          due_at : Assignment.due_at,
          html_url: Assignment.html_url,
          is_quiz_assignment : Assignment.is_quiz_assignment,
          locked_for_user : Assignment.locked_for_user,
          past_due : Assignment.in_closed_grading_period
        };
      }
    }
  cleaning.succeed();
  //returns id assignment pairs cleaned
  return cleanedCourseAssginments;
}



export async function FetchFilterAllHW() {
  console.log("//FETCHING ALL ASSIGNMENTS")
  const allCourses = await _FetchCourses();
  let AllCleanedAssginments = {};
  for (const thisCourse of allCourses) {
    //for every course
    try {
      
      //try to fetch thisCourse's assignments
      
      const AllCleanedCourseAssignments = await _FetchFilterCourseHW(thisCourse.id); // if this errs it moves to catch to warn it
      
      for (const index in AllCleanedCourseAssignments) {
        // key ID to Assignment, add it to all fetched assignments
        let CleanedCourseAssignment = AllCleanedCourseAssignments[index];
        console.log(`${_blue(CleanedCourseAssignment.name)} | Due: ${CleanedCourseAssignment.due_at}`)
        AllCleanedAssginments[CleanedCourseAssignment.id] = CleanedCourseAssignment;
        
        
      }

    } catch (err) {
      console.error(`FetchFilterAllHW Failed ${thisCourse.name}`, err);
    }
  }

  console.log("//FETCHED ALL ASSIGNMENTS")
  return AllCleanedAssginments;
}
export function oldHWFilter(savedAssignments, fetchedAssignments) {
  const oldAssignments = {};

  for (const savedID in savedAssignments) {
    if (!fetchedAssignments[savedID]) {
      const deletingSpinner = ora("collecting old assignments...").start();
      oldAssignments[savedID] = savedAssignments[savedID];
      deletingSpinner.succeed();
    }
  }

  return oldAssignments;
}
export function newHWFilter(savedAssignments, fetchedAssignments) {
  const newAssignments = {};

  for (const fetchedID in fetchedAssignments) {
    if (!savedAssignments[fetchedID]) {
      const addingSpinner = ora("collecting new assignments...").start();
      newAssignments[fetchedID] = fetchedAssignments[fetchedID] 
      addingSpinner.succeed();
    }
  }

  return newAssignments;
}
export function changedHWFilter(savedAssignments, fetchedAssignments) {
  const updatedAssignments = {};

  console.log("// CHECKING FOR UPDATES");

  for (const fetchedID in fetchedAssignments) {
    if (savedAssignments[fetchedID]) {
      const fetchedAssignment = fetchedAssignments[fetchedID];
      const updatingSpinner = ora(`Checking ${_blue(fetchedAssignment.name)} for updates...`).start();
      let assignmentNeedsUpdate = false;

      for (const fetchedProperty in fetchedAssignment) {
        if (fetchedAssignment[fetchedProperty] !== savedAssignments[fetchedID][fetchedProperty]) {
          updatedAssignments[fetchedID] = fetchedAssignment;
          updatedAssignments[fetchedID].page_id = savedAssignments[fetchedID].page_id
          assignmentNeedsUpdate = true;
        }
      }

      if (assignmentNeedsUpdate) {
        updatingSpinner.succeed();
      } else {
        updatingSpinner.fail();
      }
    }
  }
  return updatedAssignments;
}
export function readHWjson() {
const savedAssignments = _jread('SavedAssignments.json');
return savedAssignments
}
export function updateHWjson(oldSave,allNewHW,allChangedHW,allOldHW) {
  for (const changedID in allChangedHW) {
    oldSave[changedID] = allChangedHW[changedID] //overwrite
  }
  for (const newID in allNewHW) {
    oldSave[newID] = allNewHW[newID] //add
  }
  for (const oldID in allOldHW) {
    oldSave[oldID] = null //remove
  }
  let newSave = oldSave;
  const savingSpinner = ora('Saving all assignments..').start();
  _jwrite('SavedAssignments.json', newSave);
  savingSpinner.succeed();
}
