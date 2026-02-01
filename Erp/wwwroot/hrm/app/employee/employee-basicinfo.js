var employeeBasicInfo = {
    data: [],
    eData:[],
    grid: null,
    stsValue: null,
    evtValue: null,
    trfValue: null,
    disableBefore: null,
    ompApp: false,
    drApp: false,
    dbApp: false,
    caoApp: false,
    mtvApp: false,
    otApp: false,
    isReadonly: false,
    tree:null,
    init: function () {
        $(document).on('click', '[data-nav="employeeBasicInfo"]', function (e) {
            e.preventDefault();
            if (permission.hasPermission('EmployeeManagement')) {
                employeeBasicInfo.stsValue = 1;
                common.setTitle(localizer("Employee Info"));
                employeeBasicInfo.layout();
                employeeBasicInfo.create();
                $('.office-tab').hide();
                $('.office-addition-tab').hide();
                $('.education-tab').hide();
                $('.training-tab').hide();
                $('.family-tab').hide();
                $('.document-tab').hide();
                $('.leave-tab').hide();
                $('.event-tab').hide();
                $('.ramana-tab').hide();
            }
        });
    },

    getEditedEmployee: function (onSuccess, id) {
        $.post(rootPath + 'hrm/employee/getemployee', { id: id }, function (response) {
            //let res = JSON.parse(response.Response)
            //console.log(res)
            common.parseResponse(response, function (response) {
                employeeBasicInfo.ompApp = response.Permission[0].OMPApp
                employeeBasicInfo.drApp = response.Permission[0].DRApp
                employeeBasicInfo.dbApp = response.Permission[0].DBApp
                employeeBasicInfo.caoApp = response.Permission[0].CAOApp
                employeeBasicInfo.mtvApp = response.Permission[0].MTVApp
                employeeBasicInfo.otApp = response.Permission[0].OTApp
                employeeBasicInfo.eData = response.EmployeeDetail[0]
                if (common.isFunction(onSuccess)) {
                    onSuccess(response.EmployeeDetail[0]);
                }
            });
        });
    },

    layout: function (editMode, sts, evt, trf) {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <ul class="nav nav-pills" id="EmployeePillTab" role="tablist">
                            <li class="nav-item">
                                <a class="nav-link active" id="Home-Icon-Pill" data-toggle="pill" href="#HomePill" role="tab" aria-controls="HomePill" aria-selected="true"><i class="fas fa-user-circle mr-2"></i>${localizer("Employee Detail")}</a>
                            </li>
                            <li class="nav-item office-tab" data-tab="office">
                                <a class="nav-link" id="Office-Icon-Pill" data-tab="employeeOffice" data-toggle="pill" href="#OfficePill" role="tab" aria-controls="OfficePill" aria-selected="false"><i class="nav-icon fas fa-city mr-2"></i>${localizer("Office Detail")}</a>
                            </li>
                            <li class="nav-item office-addition-tab" data-tab="office-addition">
                                <a class="nav-link" id="Office-Addition-Icon-Pill" data-tab="employeeOfficeAddition" data-toggle="pill" href="#OfficeAdditionPill" role="tab" aria-controls="OfficeAdditionPill" aria-selected="false"><i class="nav-icon fas fa-city mr-2"></i>${localizer("Additional Work")}</a>
                            </li>
                            <li class="nav-item education-tab" data-tab="education">
                                <a class="nav-link" id="Education-Icon-Pill" data-tab="employeeEducation" data-toggle="pill" href="#EducationPill" role="tab" aria-controls="EducationPill" aria-selected="false"><i class="nav-icon fa fa-user-graduate mr-2"></i>${localizer("Education Detail")}</a>
                            </li>
                            <li class="nav-item training-tab" data-tab="training">
                                <a class="nav-link" id="Training-Icon-Pill" data-tab="employeeTraining" data-toggle="pill" href="#TrainingPill" role="tab" aria-controls="TrainingPill" aria-selected="false"><i class="nav-icon fas fa-chalkboard-teacher mr-2"></i>${localizer("Training Detail")}</a>
                            </li>
                            <li class="nav-item family-tab" data-tab="family">
                                <a class="nav-link" id="Family-Icon-Pill" data-tab="employeeFamily" data-toggle="pill" href="#FamilyPill" role="tab" aria-controls="ProfilePill" aria-selected="false"><i class="nav-icon fa fa-users mr-2"></i>${localizer("Family Detail")}</a>
                            </li>
                            <li class="nav-item document-tab" data-tab="document">
                                <a class="nav-link" id="Document-Icon-Pill" data-tab="employeeDocument" data-toggle="pill" href="#DocumentPill" role="tab" aria-controls="ContactPill" aria-selected="false"><i class="nav-icon fa fa-file-medical mr-2"></i>${localizer("Documents")}</a>
                            </li>
                            <li class="nav-item leave-tab" data-tab="leave">
                                <a class="nav-link" id="Leave-Icon-Pill" data-tab="employeeLeave" data-toggle="pill" href="#LeavePill" role="tab" aria-controls="LeavePill" aria-selected="false"><i class="nav-icon fas fa-leaf mr-2"></i>${localizer("Assigning Leave")}</a>
                            </li>
                            <li class="nav-ite       m event-tab" data-tab="event">
                                <a class="nav-link" id="Event-Icon-Pill" data-tab="employeeEvent" data-toggle="pill" href="#EventPill" role="tab" aria-controls="EventPill" aria-selected="false"><i class="nav-icon fas fa-calendar-check mr-2"></i>${localizer("Assigning Event")}</a>
                            </li>`;
        if (employeeBasicInfo.eData.EventId === 3 && employeeBasicInfo.eData.TransferId === 2 && employeeBasicInfo.eData.IsRamanaApplicable === true) {
            html += ` <li class="nav-item ramana-tab" data-tab="ramana">
                                <a class="nav-link" id="Ramana-Icon-Pill" data-tab="employeeRamana" data-toggle="pill" href="#RamanaPill" role="tab" aria-controls="RamanaPill" aria-selected="false"><i class="nav-icon fas fa-calendar-check mr-2"></i>${localizer("Assigning Ramana")}</a>
                            </li>`;
        }
            html +=`           </ul>
                        <div class="tab-content" id="EmployeePillTabContent">
                            <div class="tab-pane fade show active" id="HomePill" role="tabpanel" aria-labelledby="Home-Icon-Pill">
                                ${this.basicInfoFormLayout(editMode)}
                            </div>
                            <div class="tab-pane fade" id="OfficePill" role="tabpanel" aria-labelledby="Office-Icon-Pill">
                                ${employeeOffice.officeFormLayout()}
                            </div>
                            <div class="tab-pane fade" id="OfficeAdditionPill" role="tabpanel" aria-labelledby="Office-Icon-Pill">
                                ${employeeOfficeAddition.layout()}
                            </div>
                            <div class="tab-pane fade" id="EducationPill" role="tabpanel" aria-labelledby="Education-Icon-Pill style="Display:none;"">
                                ${employeeEducation.educationFormLayout()}
                            </div>
                            <div class="tab-pane fade" id="TrainingPill" role="tabpanel" aria-labelledby="Training-Icon-Pill">
                                ${employeeTraining.trainingFormLayout()}
                            </div>
                            <div class="tab-pane fade" id="FamilyPill" role="tabpanel" aria-labelledby="Family-Icon-Pill">
                                ${employeeFamily.familyFormLayout()}
                            </div>
                            <div class="tab-pane fade" id="DocumentPill" role="tabpanel" aria-labelledby="Document-Icon-Pill">
                                ${employeeDocument.documentFormLayout()}
                            </div>
                            <div class="tab-pane fade" id="LeavePill" role="tabpanel" aria-labelledby="Leave-Icon-Pill">
                                ${employeeLeave.leaveFormLayout()}
                            </div>
                            <div class="tab-pane fade" id="EventPill" role="tabpanel" aria-labelledby="Event-Icon-Pill">
                            ${employeeEvent.eventFormLayout()}
                            </div>`;
        if (employeeBasicInfo.eData.EventId === 3 && employeeBasicInfo.eData.TransferId === 2 && employeeBasicInfo.eData.IsRamanaApplicable === true) {
            html += `   <div class="tab-pane fade" id="RamanaPill" role="tabpanel" aria-labelledby="Ramana-Icon-Pill">
                            ${employeeRamana.ramanaFormLayout()}
                            </div>`;
        }
        html +=`                </div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
        common.populateImage($('[data-avatar]'));

        $('.nav-pills #Home-Icon-Pill').on('show.bs.tab', function () {
            setTimeout(function () {
                $('#Name', '.form-employee').focus();
            }, 200);
        });

        $('.nav-pills #Office-Icon-Pill').on('show.bs.tab', function () {
            setTimeout(function () {
                common.validateForm('.form-office');
            }, 200);
        });

        $('.nav-pills #Office-Addition-Icon-Pill').on('show.bs.tab', function () {
            setTimeout(function () {
                common.validateForm('.form-office-addition');
            }, 200);
        });

        $('.nav-pills #Education-Icon-Pill').on('show.bs.tab', function () {
            setTimeout(function () {
                common.validateForm('.form-education');
            }, 200);
        });

        $('.nav-pills #Training-Icon-Pill').on('show.bs.tab', function () {
            setTimeout(function () {
                common.validateForm('.form-training');
            }, 200);
        });

        $('.nav-pills #Family-Icon-Pill').on('show.bs.tab', function () {
            setTimeout(function () {
                common.validateForm('.form-family');
            }, 200);
        });

        $('.nav-pills #Document-Icon-Pill').on('show.bs.tab', function () {
            common.validateForm('.form-document');
        });

    },

    basicInfoFormLayout: function (editMode) {
        let date = new Date();
        let currentdate = date.setDate(date.getDate());
        let currentMiti = dateMiti.getMiti(currentdate).split('-');
        let disableAfter = currentMiti[0].trim() + '-' + currentMiti[1].trim() + '-' + currentMiti[2].trim();

        let html =`<form class="form-employee">
                <input data-val="true" id="Id" name="Id" type="hidden">
                <div class="form-row">
                    <div class="row col-md-9 mb-3">
                        <div class="col-md-3 mb-3">
                            <input class="form-control form-control-sm" data-label="${localizer("Name")}" data-req="true" id="Name" name="Name" type="text">
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Sex")}" data-req="true" id="Sex" name="Sex">
                                <option value="">${localizer("-- Select --")}</option>
                                <option value="1">${localizer("Male")}</option>
                                <option value="2">${localizer("Female")}</option>
                            </select>
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Marital Status")}" id="MaritalStatus" name="MaritalStatus">
                                <option value="">${localizer("-- Select --")}</option>
                                <option value="Single">${localizer("Single")}</option>
                                <option value="Married">${localizer("Married")}</option>
                                <option value="Divorced">${localizer("Divorced")}</option>
                            </select>
                        </div>
                        <div class="col-md-3 mb-3">
                            <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Date Of Birth")}" id="DateOfBirth" name="DateOfBirth" type="text">
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Religion")}" id="ReligionId" name="ReligionId"></select>
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Caste")}" id="CasteId" name="CasteId"></select>
                        </div>
                        <div class="col-md-3 mb-3">
                            <input class="form-control form-control-sm" data-label="${localizer("Email Address")}" id="EmailAddress" name="EmailAddress" type="email" data-req="true">
                        </div>
                        <div class="col-md-3 mb-3">
                            <input class="form-control form-control-sm" data-label="${localizer("Employee Device No.")}" id="EmployeeNo" name="EmployeeNo" type="text" data-req="true">
                        </div>
                        <div class="col-md-3 mb-3">
                            <input class="form-control form-control-sm" data-label="${localizer("Mobile No.")}" id="MobileNo" name="MobileNo" type="text">
                        </div>`;
        if (!editMode) {
            html += `   <div class="separator col-md-12">${localizer("Office Details")}</div>
                        <div class="col-md-3 mb-3">
                            <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Decision Miti")}" id="DecisionDate" name="DecisionDate" type="text" data-req="true" data-disable-after="${disableAfter}">
                        </div>
                        <div class="col-md-3 mb-3">
                            <input class="mask-np-date form-control form-control-sm" data-label="${localizer("Service Miti")}" id="ServiceDate" name="ServiceDate" type="text" data-req="true" data-disable-after="${disableAfter}">
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}" id="OfficeId" data-req="true" name="OfficeId"></select>
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Department")}" id="DepartmentId" data-req="true" name="DepartmentId"></select>
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Service Type")}" id="ServiceTypeId" data-req="true" name="ServiceTypeId"></select>
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Level")}" id="LevelId" data-req="true" name="LevelId"></select>
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Designation")}" id="DesignationId" data-req="true" name="DesignationId">
                                <option value="">${localizer("-- Select level first --")}</option>  
                            </select>
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("EmployeeType")}" id="EmployeeTypeId" name="EmployeeTypeId"></select>
                        </div><div id="darbandiDiv"></div>`;
            html+=`
                      <!--  <div class="col-md-3 mb-3">
                          <input class="form-control form-control-sm" data-label="${localizer("Roll No")}" id="RollNo" name="RollNo" type="text" value="1">
                        </div>  -->
                         
                        <div class="col-md-3 mb-3">
                            <input class="form-control form-control-sm" data-label="${localizer("Remarks")}" id="Remarks" name="Remarks" type="text">
                        </div>`;
        }

        html += `       <div class="separator col-md-12">${localizer("Residence Details")}</div>
                        <div class="col-md-3 mb-3">
                            <input class="form-control form-control-sm" data-label="${localizer("Address")}" id="Address" name="Address" type="text">
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Province")}" id="ProvinceId" name="ProvinceId"></select>
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("District")}" id="DistrictId" name="DistrictId">
                                <option value="">${localizer("-- Select Province first --")}</option>    
                            </select>
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Local Body")}" id="LocalBodyId" name="LocalBodyId">
                                <option value="">${localizer("-- Select District first --")}</option>    
                            </select>
                        </div>

                        <div class="separator col-md-12">${localizer("Other Details")}</div>

                        <div class="col-md-3 mb-3">
                            <input class="form-control form-control-sm" data-label="${localizer("PAN No.")}" id="PANNo" name="PANNo" type="text">
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Bank")}" id="BankId" name="BankId"></select>
                        </div>
                        <div class="col-md-3 mb-3">
                            <input class="form-control form-control-sm" data-label="${localizer("Bank a/c")}" id="BankAC" BankAC="BankAC" type="text">
                        </div>

                        <div class="col-md-3 mb-3">
                            <input class="form-control form-control-sm" data-label="${localizer("PIS No.")}" id="PISNo" name="PISNo" type="text">
                        </div>
                        <div class="col-md-3 mb-3">
                            <input class="form-control form-control-sm" data-label="${localizer("Employee Provident No.")}" id="EmployeeProvidentNo" name="EmployeeProvidentNo" type="text">
                        </div>
                        <div class="col-md-3 mb-3">
                            <input class="form-control form-control-sm" data-label="${localizer("Citizen Investment Trust No.")}" id="CitizenInvestmentTrustNo" name="CitizenInvestmentTrustNo" type="text">
                        </div>
                        <div class="col-md-3 mb-3">
                            <input class="form-control form-control-sm" data-label="${localizer("Insurance No.")}" id="InsuranceNo" name="InsuranceNo" type="text">
                        </div>
                        <div class="col-md-3 mb-3">
                            <input class="form-control form-control-sm" data-label="${localizer("Social Security Fund No.")}" id="SSFNo" name="SSFNo" type="text">
                        </div>
                        <div class="col-md-3 mb-3">
                            <input class="form-control form-control-sm" data-label="${localizer("Citizenship No.")}" id="CitizenshipNo" name="CitizenshipNo" type="text">
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Citizenship Issue District")}" id="CitizenshipIssueDistrictId" name="CitizenshipIssueDistrictId"></select>
                        </div>
                        <div class="col-md-3 mb-3">
                            <input class="mask-np-date form-control form-control-sm " data-label="${localizer("Citizenship Issue Date")}" id="CitizenshipIssueDate" name="CitizenshipIssueDate" type="text">
                        </div>
                        <div class="col-md-3 mb-3">
                            <input class="form-control form-control-sm" data-label="${localizer("Passport No.")}" id="PassportNo" name="PassportNo" type="text">
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Role")}" id="Role" name="Role" multiple="multiple"></select>
                        </div>
                        <div class="col-md-3 mb-3">
                            <input class="form-control form-control-sm" data-label="${localizer("Phone No.")}" id="PhoneNo" name="PhoneNo" type="text">
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Blood Group")}" id="BloodGroup" name="BloodGroup" data-req="true">
                                <option value="">${localizer("-- Select --")}</option>
                                <option>A+</option>
                                <option>O+</option>
                                <option>B+</option>
                                <option>AB+</option>
                                <option>A-</option>
                                <option>O-</option>
                                <option>B-</option>
                                <option>AB-</option>
                            </select>
                        </div>

                        <div class="col-md-3 mb-3">
                           <label for="IsImpaired">${localizer("Is Impaired ?")}</label>
                           <div class="form-check">
                             <input class="form-check-input" type="checkbox" id="IsImpaired" name="IsImpaired" value="true">
                           </div>
                       </div>

                    </div>
                    <div class="col-md-3 mb-3">
                        <div class="card-title with-border">${localizer("Profile Image")}</div>
                        <div class="card card-profile-1">
                            <div class="card-body text-center">
                                <div class="avatar box-shadow-2 mb-3" style="width:130px;height:130px;">
                                    <img data-avatar src="" alt="" style="height:100%;width:100%;"><input type="hidden" id="employeephoto" value="" name="Photo" />
                                </div>`;
        if (this.stsValue != 2) {
            html += `
                                <h5 class="m-0" > ${$('[data-me]').text()}</h5 >
                                <p class="mt-0 text-left"><input onchange="profile.showImage(this)" type="file" id="avatar-file" name="Image" style="font-size:10px;" /></p>
                `;
        }
        html += `
                            </div>     
                        </div>
        `;
        if (employeeBasicInfo.ompApp && editMode) {
            html += `
                        <div>
                            <label class="checkbox checkbox-success">
                                <input type="checkbox" id="IsMultiOfficePunchApplied" name="IsMultiOfficePunchApplied" value="true" />
                                <span>${localizer("Multi office punching allow")}</span><span class="checkmark"></span>
                            </label>
                        </div>
            `;
        }
        if (employeeBasicInfo.drApp && editMode) {
            html += `
                        <div>
                            <label class="checkbox checkbox-success">
                                <input type="checkbox" id="IsDutyRosterApplied" name="IsDutyRosterApplied" value="true" />
                                <span>${localizer("Duty roster allow")}</span><span class="checkmark"></span>
                            </label>
                        </div>
            `;
        }
        if (employeeBasicInfo.caoApp && editMode) {
            html += `
                        <div>
                            <label class="checkbox checkbox-success">
                                <input type="checkbox" id="IsCAO" name="IsCAO" value="true" />
                                <span>${localizer("Is CAO")}</span><span class="checkmark"></span>
                            </label>
                        </div>
            `;
        }
        html +=`
                    </div>`;
        if (this.stsValue != 2) {
            html += `<div class="form-group form-footer">
                        <button type="submit" class="btn btn-sm btn-primary pull-right btn-rounded ladda-button basic-ladda-button" data-style="expand-right"> ${localizer("Submit")}</button>
                        <a href="javascript:;" data-nav="employee" class="btn btn-sm btn-secondary pull-right btn-rounded ml-2"> ${localizer("Back To List")}</a>
                    </div>`;
        }
        html += `</div>
             </form>`;

        return html;
    },

    create: function (data) {
        if (!data) {
            globalSetting.get(function (response) {
                if (response.IsDarbandiApplicable) {
                    $(`<div class="col-md-3 mb-3"></div>                        
                        <div class= "col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Service")}" id="DarbandiServiceId" name="DarbandiServiceId"></select >
                        </div>
                        <div class="col-md-3 mb-3">
                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Group")}" id="DarbandiGroupId" name="DarbandiGroupId">
                                <option value="">-- ${localizer("Select Service first")} --</option>  
                            </select>
                        </div>`).insertBefore('#darbandiDiv');
                    common.validateForm('.form-employee');
                    $(".chosen-select").chosen({ width: "100%" });

                    $('#DarbandiServiceId').on('change', function () {
                        var DarbandiServiceId = $('#DarbandiServiceId').val();
                        darbandigroup.get(function (dsdata) {
                            $('#DarbandiGroupId').loadList({
                                source: (dsdata || []).filter(x => x.DarbandiServiceId === parseInt(DarbandiServiceId)),
                            });
                        });
                    });
                    darbandiservice.get(function (response) {
                        $('#DarbandiServiceId').loadList({
                            source: response,
                        });
                        $('#DarbandiServiceId').trigger('change');
                    });
                }
            });
        }
        
        var frm = $('.form-employee');
        common.validateForm(frm);

        $(".chosen-select").chosen({ width: "100%" });

        $('#Name', frm).focus();

        function setInputFilter(textbox, inputFilter) {
            ["input", "keydown", "keyup", "mousedown", "mouseup", "select", "contextmenu", "drop"].forEach(function (event) {
                textbox.addEventListener(event, function () {
                    if (inputFilter(this.value)) {
                        this.oldValue = this.value;
                        this.oldSelectionStart = this.selectionStart;
                        this.oldSelectionEnd = this.selectionEnd;
                    } else if (this.hasOwnProperty("oldValue")) {
                        this.value = this.oldValue;
                        this.setSelectionRange(this.oldSelectionStart, this.oldSelectionEnd);
                    } else {
                        this.value = "";
                    }
                });
            });
        }

        setInputFilter(document.getElementById("MobileNo"), function (value) {
            return /^\d*$/.test(value) && (value === "" || parseInt(value) <= 9999999999);
        });
        setInputFilter(document.getElementById("EmployeeNo"), function (value) {
            return /^\d*$/.test(value);
        });

        office.get(function (response) {
            $('#OfficeId').loadList({
                source: response.OfficeDetail,
            });
        });

        employeeType.get(function (response) {
            $('#EmployeeTypeId').loadList({
                source: response,
            });
        });

        department.get(function (response) {
            $('#DepartmentId').loadTreeList({
                source: response,
            });
        });

        //department.get(function (departments) {
        //    $('.ctl-dept').dxDropDownBox({
        //        //value: "1_1", 
        //        valueExpr: "Id",
        //        displayExpr: "Name",
        //        placeholder: localizer('-- Select --'),
        //        showClearButton: true,
        //        dataSource: departments,
        //        contentTemplate: function (e) {
        //            var value = e.component.option("value"),
        //                $treeView = $("<div id='dep-tree'>").dxTreeView({
        //                    dataSource: e.component.getDataSource(),
        //                    dataStructure: "plain",
        //                    keyExpr: "Id",
        //                    parentIdExpr: "ParentId",
        //                    selectionMode: "single",
        //                    displayExpr: "Name",
        //                    selectByClick: true,
        //                    onContentReady: function (args) {
        //                        syncTreeViewSelection(args.component, value);
        //                    },
        //                    selectNodesRecursive: false,
        //                    onItemSelectionChanged: function (args) {
        //                        var selectedKeys = args.itemData.Id;
        //                        e.component.option("value", selectedKeys);
        //                        e.component.close();
        //                    }
        //                });
        //            treeView = $treeView.dxTreeView("instance");

        //            e.component.on("valueChanged", function (args) {
        //                syncTreeViewSelection(treeView, args.value);
        //            });

        //            return $treeView;
        //        }
        //    });
        //});

       

        $('#LevelId').on('change', function () {
            var levelId = $('#LevelId').val();
            designation.get(function (dgdata) {
                $('#DesignationId').loadList({
                    source: (dgdata[0].DesignationDetail || []).filter(x => x.LevelId === parseInt(levelId)),
                });
            });
        });

        level.get(function (response) {
            $('#LevelId').loadList({
                source: response,
            });
            $('#LevelId').trigger('change');
        });
        

        serviceType.get(function (response) {
            $('#ServiceTypeId').loadList({
                source: response[0].ServiceTypeDetail,
            });
        });

        commonCall.getProvince(function (response) {
            $('#ProvinceId').loadList({
                source: response,
                textField: "NameNp",
                selectedValue: data ? data.ProvinceId : null
            });
            $('#ProvinceId').trigger('change');
        });

        $('#ProvinceId').on('change', function () {
            var provinceId = $('#ProvinceId').val();
            commonCall.getDistrict(function (dsData) {
                $('#DistrictId').loadList({
                    source: (dsData || []).filter(x => x.ProvinceId === parseInt(provinceId)),
                    textField: "NameNp",
                    selectedValue: data ? data.DistrictId : null
                });
                $('#DistrictId').trigger('change');
            });
        });

        $('#DistrictId').on('change', function () {
            var districtId = $('#DistrictId').val();
            commonCall.getLocalBody(function (lbData) {
                $('#LocalBodyId').loadList({
                    source: (lbData || []).filter(x => x.DistrictId === parseInt(districtId)),
                    textField: "NameNp",
                    selectedValue: data ? data.LocalBodyId : null
                });
            });
        });

        //$('#ProvinceId').trigger('change');
        //$('#DistrictId').trigger('change');

        commonCall.getDistrict(function (response) {
            $('#CitizenshipIssueDistrictId').loadList({
                source: response,
                textField: "NameNp",
                selectedValue: data ? data.CitizenshipIssueDistrictId : null
            });
        });

        employee.role(function (response) {
            $('#Role').loadList({
                source: response,
                optionalLabel: false,
                afterLoad: function () {
                    response.splice(0, 1);
                }
            });
        });

        religion.get(function (response) {
            $('#ReligionId').loadList({
                source: response,
                selectedValue: data ? data.ReligionId : null
            });
        })
        caste.get(function (response) {
            $('#CasteId').loadList({
                source: response,
                selectedValue: data ? data.CasteId : null
            });
        })

        bank.get(function (response) {
            $('#BankId').loadList({
                source: response,
                selectedValue: data ? data.BankId : null
            });
        });


        //validation
        $('#EmailAddress', frm).on('change', function () {
            $('#EmailAddress').next().removeClass("field-validation-valid").removeClass("field-validation-error").html(`<span id='EmployeeNo-error'></span>`);
            $('#EmailAddress').removeClass("input-validation-error").attr("aria-invalid", "false");

            var email = $('#EmailAddress').val();
            var id = $('#Id').val();
            if (email) {
                $.post(rootPath + 'hrm/employee/duplicateemployeeemail', { email: email, id: id }, function (response) {
                    common.parseResponse(response, function (response) {
                        if (response[0].Status == 1) {
                            $('#EmailAddress').next().removeClass("field-validation-valid").addClass("field-validation-error").html(`<span id='EmployeeNo-error'>${localizer("The Email Address already taken.")}</span>`);
                            $('#EmailAddress').addClass("input-validation-error").attr("aria-invalid", "true");
                        }
                    })
                });
            }

        });
        $('#EmployeeNo', frm).on('change', function () {
            $('#EmployeeNo').next().removeClass("field-validation-valid").removeClass("field-validation-error").html(`<span id='EmployeeNo-error'></span>`);
            $('#EmployeeNo').removeClass("input-validation-error").attr("aria-invalid", "false");

            var empNo = $('#EmployeeNo').val();
            var id = $('#Id').val();
            if (empNo) {
                $.post(rootPath + 'hrm/employee/duplicateemployeeno', { empNo: empNo, id: id }, function (response) {
                    common.parseResponse(response, function (response) {
                        if (response[0].Status == 1) {
                            $('#EmployeeNo').next().removeClass("field-validation-valid").addClass("field-validation-error").html(`<span id='EmployeeNo-error'>${localizer("The Employee No. already exist.")}</span>`);
                            $('#EmployeeNo').addClass("input-validation-error").attr("aria-invalid", "true");
                        }
                    })
                });
            }

        });
        $('#MobileNo', frm).on('change', function () {
            $('#MobileNo').next().removeClass("field-validation-valid").removeClass("field-validation-error").html(`<span id='EmployeeNo-error'></span>`);
            $('#MobileNo').removeClass("input-validation-error").attr("aria-invalid", "false");

            var mobileNo = $('#MobileNo').val();
            var id = $('#Id').val();
            if (mobileNo) {
                $.post(rootPath + 'hrm/employee/duplicateemployeemobile', { mobileNo: mobileNo, id: id }, function (response) {
                    common.parseResponse(response, function (response) {
                        if (response[0].Status == 1) {
                            $('#MobileNo').next().removeClass("field-validation-valid").addClass("field-validation-error").html(`<span id='EmployeeNo-error'>${localizer("The Mobile Number already taken.")}</span>`);
                            $('#MobileNo').addClass("input-validation-error").attr("aria-invalid", "true");
                        }
                    })
                });
            }

        });

        $("#DecisionDate", frm).on("change", function () {
            employeeBasicInfo.onDateChange();

        });

        $(frm).submitForm({
            url: rootPath + 'hrm/employee/postemployee',
            resetForm: false,
            beforeSend: function () {
                let isValid = true;
                let etrId = $('#Id').val();
                var email = $('#EmailAddress').val();
                var empNo = $('#EmployeeNo').val();
                var mobileNo = $('#MobileNo').val();

                if (email) {
                    $.post(rootPath + 'hrm/employee/duplicateemployeeemail', { email: email, id: etrId }, function (response) {
                        common.parseResponse(response, function (response) {
                            if (response[0].Status == 1) {
                                $('#EmailAddress').next().removeClass("field-validation-valid").addClass("field-validation-error").html(`<span id='EmployeeNo-error'>${localizer("The Email Address already taken.")}</span>`);
                                $('#EmailAddress').addClass("input-validation-error").attr("aria-invalid", "true");
                                isValid = false;
                            }
                        })
                    });
                }
                if (empNo) {
                    $.post(rootPath + 'hrm/employee/duplicateemployeeno', { empNo: empNo, id: etrId }, function (response) {
                        common.parseResponse(response, function (response) {
                            if (response[0].Status == 1) {
                                if (response[0].Status == 1) {
                                    $('#EmployeeNo').next().removeClass("field-validation-valid").addClass("field-validation-error").html(`<span id='EmployeeNo-error'>${localizer("The Employee No. already exist.")}</span>`);
                                    $('#EmployeeNo').addClass("input-validation-error").attr("aria-invalid", "true");
                                    isValid = false;
                                }
                            }
                        })
                    });
                }
                if (mobileNo) {
                    $.post(rootPath + 'hrm/employee/duplicateemployeemobile', { mobileNo: mobileNo, id: etrId }, function (response) {
                        common.parseResponse(response, function (response) {
                            if (response[0].Status == 1) {
                                $('#MobileNo').next().removeClass("field-validation-valid").addClass("field-validation-error").html(`<span id='EmployeeNo-error'>${localizer("The Mobile Number already taken.")}</span>`);
                                $('#MobileNo').addClass("input-validation-error").attr("aria-invalid", "true");
                                isValid = false;
                            }
                        })
                    });
                }

                //Not to enter in editing employee case
                if (!etrId) {
                    //manually entry future date as max date can be current date
                    let currentMiti = dateMiti.getMiti(new Date).split('-');
                    let nLogDate = $('#ServiceDate').val();
                    var enteredMiti = nLogDate.split('-');
                    var currentMitiValue = parseInt(currentMiti[0] + currentMiti[1] + currentMiti[2]);
                    var enteredMitiValue = parseInt(enteredMiti[0] + enteredMiti[1] + enteredMiti[2]);

                    //Max date calculation
                    if (enteredMitiValue > currentMitiValue) {
                        $.alert({
                            type: 'red',
                            icon: 'fas fa-exclamation',
                            title: '',
                            content: `<h4>${localizer("Entered miti should not be greater then current miti !")}</h4>`
                        });
                        isValid = false;
                    }
                }
                return isValid;
            },
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    if ($('#Id').val() > 0) {
                        common.updateModel(employee.data, response.EmployeeDetail[0].Id, response.EmployeeDetail[0]);
                    } else {
                        employee.data.push(response.EmployeeDetail[0]);
                    }
                    common.resetForm($('.form-employee'));
                    let elem = '<a data-id= "' + response.EmployeeDetail[0].Id + '"</a>';
                    employeeBasicInfo.edit(elem);
                    //to refresh the Role management list
                    roleManagement.getUser();

                });
            }
        });
    },

    edit: function (ctx) {
        //let data = common.find(employee.data, $(ctx).attr('data-id'));
        employeeBasicInfo.isReadonly =
            permission.hasPermission('DepartmentAdministrator');

        employeeBasicInfo.getEditedEmployee(function (data) {
            console.log(data);
            showLoader();
            employeeBasicInfo.stsValue = data.Status;
            employeeBasicInfo.evtValue = data.EventId;
            employeeBasicInfo.trfValue = data.TransferId;
            employeeBasicInfo.layout(true);
            employeeBasicInfo.create(data);
            let frm = $('.form-employee');
            common.populateData(frm, data);

            if (employeeBasicInfo.isReadonly) {
                $('.form-employee :input').prop('disabled', true);
                $('.form-office :input').prop('disabled', true);
                $('.form-office-addition :input').prop('disabled', true);
                $('.form-education :input').prop('disabled', true);
                $('.form-training :input').prop('disabled', true);
                $('.form-family :input').prop('disabled', true);
                $('.form-document :input').prop('disabled', true);
                $('.form-leave :input').prop('disabled', true);

                $('.chosen-select').prop('disabled', true).trigger('chosen:updated');

                // Hide submit button
                $('.form-footer').hide();
                $('#avatar-file').hide();
            }

            common.populateImage($('[data-avatar]'), data.Photo);
            setTimeout(function () {
                common.populateMultiSelect('#Role', data ? data.Role : null);
            }, 200);
            $('.form-document #D_EmployeeId').val($(ctx).attr('data-id'));
            $('.form-leave #L_EmployeeId').val($(ctx).attr('data-id'));
            common.setTitle(data.Name);
            if (data.Status == 2) {
                common.readonlyForm(frm);
                common.readonlyForm($('.form-office'));
            }
            $('#Sex').trigger('chosen:updated');
            $('#MaritalStatus').trigger('chosen:updated');
            $('#ReligionId').trigger('chosen:updated');
            $('#CasteId').trigger('chosen:updated');
            $('#ProvinceId').trigger('chosen:updated');
            $('#DistrictId').trigger('chosen:updated');
            $('#LocalBodyId').trigger('chosen:updated');
            $('#BloodGroup').trigger('chosen:updated');
            $('#CitizenshipIssueDistrictId').trigger('chosen:updated');

            employeeOffice.get(); //to get service date at time of event(transfer);
            hideLoader();
        }, $(ctx).attr('data-id'));
    },
    onDateChange: function () {
        var decisionDate = $("#DecisionDate").val();
        var serviceDate = $("#ServiceDate").val();
        if (serviceDate === "") {
            $("#ServiceDate").val(decisionDate);
        }

        var datefrom = decisionDate.split("-");
        employeeBasicInfo.disableBefore = datefrom[0].trim() + '-' + datefrom[1].trim() + '-' + datefrom[2].trim();
        $("#ServiceDate").attr('data-disable-before', employeeBasicInfo.disableBefore);
        common.initNpDateMask();
    }
}
$(document).ready(function () {
    employeeBasicInfo.init();
});
var syncTreeViewSelection = function (treeView, value) {
    if (!value) {
        treeView.unselectAll();
    } else {
        treeView.selectItem(value);
    }
};