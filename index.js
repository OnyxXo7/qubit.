
import fs from 'fs';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import ora from 'ora';
import { ThreadChannel } from 'discord.js';
import { allowedNodeEnvironmentFlags } from 'process';
dotenv.config();
function blue(string) {
return `\x1b[34m${string}\x1b[0m`

}
//i need to store this in a json , and read+ write to it

function jread(filename){
    let jsonstr = fs.readFileSync(`./${filename}`, "utf-8");
    let data = JSON.parse(jsonstr);
    return data;
}

function jwrite(filename,data){
    let string = JSON.stringify(data,null,2);
    fs.writeFileSync(filename,string,'utf8');
}

async function canvasFetch(url) {
  
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${process.env.apiKey}`,
    },
  });
  if (!response.ok) {
    console.log(`failed to execute fetch :( ${response.status}: ${response.statusText}`);
  }
  return response.json();
}

async function fetchCourses() {
  return await canvasFetch(`https://${process.env.schoolDomain}/api/v1/courses?per_page=100`);
  
}

async function getSubmissionObject(course_id,AssignmentID) {
  const submissionObject = await canvasFetch(`https://${process.env.schoolDomain}/api/v1/courses/${course_id}/assignments/${AssignmentID}/submissions/self`)
  return submissionObject
}

async function fetchCourseAssignments(course_id) {
  const thisCourse = await canvasFetch(`https://${process.env.schoolDomain}/api/v1/courses/${course_id}`);
  //get all uncleaned assignments for this course
  console.log(`==== ${thisCourse.name} ====`)
  let fetching = ora(`/Fetching...`).start();
  const uncleanedCourseAssignments = await canvasFetch(`https://${process.env.schoolDomain}/api/v1/courses/${course_id}/assignments?per_page=100`);
  fetching.succeed();
  let cleaning = ora(`/cleaning...`).start();

  //in fetching the course assignments i also clean,
  //it might be better to use clean a wrapper. (later)
  const now = new Date();
  const future = new Date(now);
  const past = new Date(now);
  future.setDate(now.getDate() + 14);
  past.setDate(now.getDate() - 7)


  let cleanedCourseAssginments = []
  
    for (const index in uncleanedCourseAssignments) {


      //get the current uncleaned assignment
      let Assignment = uncleanedCourseAssignments[index];
      //get the score and graded property from the submission object
      let SubmissionObject = await getSubmissionObject(thisCourse.id,Assignment.id)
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
          turnedIn : false, // need to pull as well
          graded : isGraded,
          score : assignmentScore,
          points_possible: Assignment.points_possible,
          due_at : Assignment.due_at,
          html_url: Assignment.html_url,
        };
          

      }

    }
  cleaning.succeed();
  //returns id assignment pairs cleaned
  return cleanedCourseAssginments;
}

async function FetchAllAssignments() {
  console.log("//FETCHING ALL ASSIGNMENTS")
  const allCourses = await fetchCourses();
  let AllfetchedAssignments = {};
  for (const thisCourse of allCourses) {
    //for every course
    try {
      
      //try to fetch thisCourse's assignments
      
      const AllCourseAssignments = await fetchCourseAssignments(thisCourse.id); // if this errs it moves to catch to warn it
      
      for (const index in AllCourseAssignments) {
        // key ID to Assignment, add it to all fetched assignments
        let Assignment = AllCourseAssignments[index];
        console.log(`${blue(Assignment.name)} | Due: ${Assignment.due_at}`)
        AllfetchedAssignments[Assignment.id] = Assignment;
        
        
      }

    } catch (err) {
      console.error(`FetchAllAssignments Failed ${thisCourse.name}`, err);
    }
  }

  console.log("//FETCHED ALL ASSIGNMENTS")
  return AllfetchedAssignments;
}
(async () => {
  let AllFetchedAssignments = await FetchAllAssignments();
  //delete and update (needs proper functions)
  let AllSavedAssignments = jread('SavedAssignments.json')
  let AllUpdatedAssignments = {}
  let AllNewAssignments = {}
  let AllDeleteAssignments = {}
  for(const key in AllSavedAssignments) {
    if (!AllFetchedAssignments[key]){// if saved doesn't exist in the fetched assignments (delete)
      //delete
      let deleteingAssignments = ora("finding delete assignments...").start();
      AllDeleteAssignments[ID] = AllSavedAssignments[ID]
    
      deleteingAssignments.succeed();
    }
  }
  console.log("//LOGGING UPDATED AND NEW ASSIGNMENTS")
  
 
  for(const ID in AllFetchedAssignments){
    if (!AllSavedAssignments[ID]){// fetch not found in Saved, (add Assignment)
        //add assignment
        let adding = ora("finding new assignments...").start();
        adding.succeed();
        AllNewAssignments[ID] = AllFetchedAssignments[ID]
        AllNewAssignments[ID]["NotionPageID"] = 123456

    }else{//fetch found in saved (may need update)
     
      let FetchedAssignment = AllFetchedAssignments[ID]
      //loop Saved (or fetched, doesnt matter)
      //update
      let updateing = ora(`Checking ${blue(FetchedAssignment.name)} for updates...`).start();
      let AssignmentNeededUpdate = false
      for (const property in FetchedAssignment) {

        
      
      
	      if (property != "NotionPageID" && ( FetchedAssignment[property] != AllSavedAssignments[ID][property])){
          AllUpdatedAssignments[ID] = FetchedAssignment
          AllUpdatedAssignments[ID]["NotionPageID"] = AllSavedAssignments[ID]["NotionPageID"]
          AssignmentNeededUpdate = true
        
		    
        }
      
      }
      if(AssignmentNeededUpdate) {
        updateing.succeed();
      }else{
        updateing.fail();
      }
    
    }
  }
  let Saving = ora('Saving all assignments..').start();
  jwrite('SavedAssignments.json',AllFetchedAssignments);
  Saving.succeed();
  console.log("Done!")
})();


