var employeeProfile = {
    data: [],
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav="employee-profile"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="employee-profile"]');
            employeeProfile.layout();
            
        });
    },
    layout: function () {
        common.setTitle(localizer("My Profile"));
        let html =`<div class="demo-container col-md-12 my-profile">    
                    <div class="row">
                        <div class="col-md-12">
                            <div class="card">
                                <div class="card-body">
                                    <div class="basicInfo-List"></div>
                                </div>
                            </div>                            
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-md-6">
                            <div class="personalInfo-List"></div>
                        </div>
                        <div class="col-md-6">
                            <div class="emergencyInfo-List"></div>
                            <div class="familyInfo-List"></div>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-md-6">
                            <div class="eventInfo-list"></div>                           
                        </div>
                        <div class="col-md-6">
                            <div class="educationInfo-List"></div> 
                        </div>
                    </div>                    
                </div>`;
        common.setWorkspace(html);
        $.post(rootPath + 'hrm/report/getemployeeprofile', function (response) {
            common.parseResponse(response, function (response) {               
                //Basic Information
                response.EmployeeDetail[0].ServiceDate = dateMiti.getMiti(response.EmployeeDetail[0].ServiceDate); 
                var BirthDateSplit = response.EmployeeDetail[0].DateOfBirth.split("-");
                var monthName = dateMiti.getMonthNameKey(BirthDateSplit[1]);
                var EmpBirthDate = response.EmployeeDetail[0].DateOfBirth === ""? "":  monthName + ' ' + BirthDateSplit[2];
                var Gender = response.EmployeeDetail[0].Sex === '1' ? localizer('Male') : localizer('Female');
                let photo = getFinalfilePath(response.EmployeeDetail[0].Photo)
                let basicInfo = `<div class="row">
								<div class="col-md-12">
									<div class="profile-view">
										<div class="profile-img-wrap">
											<div class="profile-img">
												<img alt="" src="${photo}">
											</div>
										</div>
										<div class="profile-basic">
											<div class="row">
												<div class="col-md-5">
													<div class="profile-info-left">
														<h2 class="user-name"><b>${response.EmployeeDetail[0].Name}</b></h2>
														<h5 class="text-muted"><b>${response.EmployeeDetail[0].DesignationName}</b></h5>
														<h6 class="text-muted"><b>${response.EmployeeDetail[0].LevelName}</b></h6>
														<div class="staff-id mb-2"><b>${localizer("Employee Device No.")} : ${response.EmployeeDetail[0].EmployeeNo}</b></div>
														<h5 class="doj text-muted"><b>${localizer("Service Miti")} : ${response.EmployeeDetail[0].ServiceDate}</b></h5>
													</div>
												</div>
												<div class="col-md-7">
													<ul class="personal-info-head">
														<li>
															<div class="title"><b>${localizer("Mobile No.")} :</b></div>
															<div class="text"><b>${response.EmployeeDetail[0].MobileNo ? response.EmployeeDetail[0].MobileNo: ''}</b></div>
														</li>
														<li>
															<div class="title"><b>${localizer("Email Address")} :</b></div>
															<div class="text"><b>${response.EmployeeDetail[0].EmailAddress}</b></div>
														</li>
														<li>
															<div class="title"><b>${localizer("Birthday")} :</b></div>
															<div class="text"><b>${EmpBirthDate}</b></div>
														</li>
														<li>
															<div class="title"><b>${localizer("Address")} :</b></div>
															<div class="text"><b>${response.EmployeeDetail[0].Address}</b></div>
														</li>
														<li>
															<div class="title"><b>${localizer("Sex")} :</b></div>
															<div class="text"><b>${localizer(Gender)}</b></div>
														</li>														
													</ul>
												</div>
												</div>
											</div>
										</div>
									</div>
								</div>
							</div>`;
                $('.basicInfo-List').html(basicInfo);
                //Personal Information
                let personalInformation = `<div class="card profile-box flex-fill">
                                                    <div class="card-body">
                                                        <h2 class="card-title"><b>${localizer("Personal Information")}</b></h2><br/>
                                                        <ul class="personal-info">
                                                           <li>
                                                                <div class="title"><b>${localizer("Contact Number")} :</b></div>
                                                                <div class="text"><b>${response.EmployeeDetail[0].PhoneNo ? response.EmployeeDetail[0].PhoneNo : '&nbsp;'}</b></div>
                                                            </li>
                                                            <li>
                                                                <div class="title"><b>${localizer("Marital Status")} :</b></div>
                                                                <div class="text"><b>${response.EmployeeDetail[0].MaritalStatus ? localizer(response.EmployeeDetail[0].MaritalStatus) : '&nbsp;'}</b ></div >
                                                            </li>
                                                            <li>
                                                                <div class="title"><b>${localizer("Religion")} :</b></div>
                                                                <div class="text"><b>${response.EmployeeDetail[0].ReligionName ? response.EmployeeDetail[0].ReligionName : '&nbsp;'}</b></div>
                                                            </li> 
                                                             <li>
                                                                <div class="title"><b>${localizer("Caste")} :</b></div>
                                                                <div class="text"><b>${response.EmployeeDetail[0].CasteName ? response.EmployeeDetail[0].CasteName : '&nbsp;'}</b></div>
                                                            </li>
                                                            <li>
                                                                <div class="title"><b>${localizer("Citizenship No.")} :</b></div>
                                                                <div class="text"><b>${response.EmployeeDetail[0].CitizenshipNo ? response.EmployeeDetail[0].CitizenshipNo : '&nbsp;'}</b></div>
                                                            </li>
                                                            <li>
                                                                <div class="title"><b>${localizer("Citizenship Issue District")} :</b></div>
                                                                <div class="text"><b>${response.EmployeeDetail[0].DistrictName ? response.EmployeeDetail[0].DistrictName : '&nbsp;'}</b></div>
                                                            </li>
                                                             <li>
                                                                <div class="title"><b>${localizer("Citizenship Issue Date")} :</b></div>
                                                                <div class="text"><b>${response.EmployeeDetail[0].CitizenshipIssueDate ? response.EmployeeDetail[0].CitizenshipIssueDate : '&nbsp;'}</b></div>
                                                            </li>
                                                            ${response.EmployeeDetail[0].EmployeeProvidentNo === '' ? '' : ` <li><div class="title"><b>${localizer("Employee Provident No.")} :</b></div><div class="text"><b>` + response.EmployeeDetail[0].EmployeeProvidentNo + '</b></div></li> '} 
                                                            ${response.EmployeeDetail[0].CitizenInvestmentTrustNo === '' ? '' : ` <li><div class="title"><b>${localizer("Citizen Investment Trust No.")} :</b></div><div class="text"><b>` + response.EmployeeDetail[0].CitizenInvestmentTrustNo + '</b></div></li> '} 
                                                            ${response.EmployeeDetail[0].InsuranceNo === '' ? '' : `<li> <div class="title"><b>${localizer("Insurance No.")} :</b></div><div class="text"><b>` + response.EmployeeDetail[0].InsuranceNo + '</b></div></li> '} 
                                                            ${response.EmployeeDetail[0].PassportNo === '' ? '' : `<li> <div class="title"><b>${localizer("Passport No.")} :</b></div><div class="text"><b>` + response.EmployeeDetail[0].PassportNo + '</b></div></li> '}                                                                
                                                            ${response.EmployeeDetail[0].SSFNo === '' ? '' : ` <li><div class="title"><b>${localizer("Social Security Fund No.")} :</b></div><div class="text"><b>` + response.EmployeeDetail[0].SSFNo + '</b></div></li> '}
                                                            ${response.EmployeeDetail[0].PISNo === '' ? '' : ` <li><div class="title"><b>${localizer("PIS No.")} :</b></div><div class="text"><b>` + response.EmployeeDetail[0].PISNo +'</b></div></li> '}                                                                
                                                        </ul>
                                                    </div>
                                                </div>`;
                $('.personalInfo-List').html(personalInformation);
                //Emergency Information
                var emergencyInfo = Enumerable.from(response.EmployeeFamilyDetail).where(x => x.IsEmergency = 1).toArray();
                let emergencyDetail = ` `;
                emergencyDetail += ` <div class="card profile-box flex-fill">
                                                 <div class="card-body">
                                                    <h3 class="card-title">${localizer("Emergency Contact")}</h3><br/>
                                                    <div class="experience-box">`;
                for (let ei = 0; ei < emergencyInfo.length; ei++) {
                        emergencyDetail += `<ul class="experience-list ">
                                                        <li>
                                                            <div class="experience-user">
                                                                <div class="before-circle"></div>
                                                            </div>
                                                            <div class="experience-content">
                                                                <div class="timeline-content">
                                                                    <h4 class="name">${emergencyInfo[ei].Name}</h4>
                                                                    <div>Relation : ${emergencyInfo[ei].RelationName}</div>
                                                                    <div>ContactNo : ${emergencyInfo[ei].ContactNo}</div>
                                                                </div>
                                                            </div>
                                                        </li>
                                                    </ul>`;
                    }
                emergencyDetail += `</div>
                                             </div>
                                           </div>`;
                $('.emergencyInfo-List').html(emergencyDetail);
                    //Family Information
                if (response.EmployeeFamilyDetail !== null) {
                    
                        response.EmployeeFamilyDetail.forEach(function (val) {
                            val.Dob = dateMiti.getMiti(val.Dob);
                        });
                    }
                    let familyDetail = `<div class="card profile-box flex-fill">
                                            <div class="card-body">
                                                <h3 class="card-title">${localizer("Family Information")}</h3><br/>
                                                   <div class="familyDetail-List"></div>                
                                            </div>
                                        </div>`;
                $('.familyInfo-List').html(familyDetail);
                
                    $('.familyDetail-List').dxDataGrid({
                        dataSource: response.EmployeeFamilyDetail,
                        allowColumnResizing: true,
                        showRowLines: true,
                        showBorders: true,
                        columns: [
                            {
                                dataField: "Name",
                                caption: localizer("Name")
                            },
                            {
                                dataField: "RelationName",
                                caption: localizer("Relation")
                            },
                            {
                                dataField: "Dob",
                                caption: localizer("Date Of Birth")
                            },
                            {
                                dataField: "ContactNo",
                                caption: localizer("Contact Number")
                            }
                        ]
                    }).dxDataGrid('instance');

                //Education Information
                var educationInfo = Enumerable.from(response.EmployeeEducationDetail).toArray();
                let educationDetail = ` `;
                    educationDetail += ` <div class="card profile-box flex-fill">
                                             <div class="card-body">
                                                <h3 class="card-title">${localizer("Education Information")}</h3><br/>
                                                <div class="experience-box">`;
                    for (let ed = 0; ed < educationInfo.length; ed++) {
                            educationDetail += `<ul class="experience-list ">
                                                    <li>
                                                        <div class="experience-user">
                                                            <div class="before-circle"></div>
                                                        </div>
                                                        <div class="experience-content">
                                                            <div class="timeline-content">
                                                                <h4 class="name">${educationInfo[ed].Institution}</h4>
                                                                <div>${educationInfo[ed].Facalty}</div>
                                                                <span class="time">${educationInfo[ed].CompletionYear}</span>
                                                            </div>
                                                        </div>
                                                    </li>
                                                </ul>`;
                                    }
                        educationDetail += `</div>
                                         </div>
                                       </div>`;
                    $('.educationInfo-List').html(educationDetail);
            //Employee Event
                var eventInfo = Enumerable.from(response.EmployeeEventDetail).toArray();
                if (eventInfo !== null) {
                    eventInfo.forEach(function (val) {
                        val.DecisionDate = dateMiti.getMiti(val.DecisionDate);
                        val.ServiceDate = dateMiti.getMiti(val.ServiceDate);
                    });
                }
                let eventDetail = ` `;
                eventDetail  += ` <div class="card profile-box flex-fill">
                                             <div class="card-body">
                                                <h3 class="card-title">${localizer("Event Information")}</h3><br/>
                                                <div class="experience-box">`;
                for (let ed = 0; ed < eventInfo.length; ed++) {
                    eventDetail += `<div class="mt-2"><h4><u>${localizer(eventInfo[ed].Event)}</u><h4></div>
                                        <ul class="experience-list">                                                    
                                                    <li>
                                                        <div class="experience-user">                                                            
                                                            <div class="before-circle"></div>
                                                        </div>
                                                        <div class="experience-content">
                                                            <div class="timeline-content">
                                                                <h4 class="name">${eventInfo[ed].Office}</h4>
                                                                ${`<div><b> ${localizer("Decision Miti")}</b> / <b> ${localizer("Service Miti")} </b>: ` + eventInfo[ed].DecisionDate + ` / ` + eventInfo[ed].ServiceDate + `</div>`} 
                                                                ${`<div><b>${localizer("Department")} / ${localizer("Service Type")}: </b>` + eventInfo[ed].Department + ` / ` + eventInfo[ed].ServiceType + `</div>`} 
                                                                ${`<div><b>${localizer("Level")} / ${localizer("Designation")} </b>:` + eventInfo[ed].Level + ` / ` + eventInfo[ed].Designation + `</div>`}                                                               
                                                                ${eventInfo[ed].IsDarbandiApplicable === false ? '' : `<div><b>${localizer("Service")} / ${localizer("Group")}</b>:` + eventInfo[ed].DarbandiServiceName + ` / ` + eventInfo[ed].DarbandiGroupName + `</div>`}
                                                            </div>
                                                        </div>
                                                    </li>
                                                </ul>`;
                }
                eventDetail  += `</div>
                                         </div>
                                       </div>`;
                $('.eventInfo-list').html(eventDetail);
               
            });
        });       
    },   
};
$(document).ready(function () {
    employeeProfile.init();
});