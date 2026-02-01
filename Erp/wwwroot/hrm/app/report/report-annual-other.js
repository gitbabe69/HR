var employeeAnnOther = {
    init: function () {
        $(document).on('click', '[data-nav="employee-annual-attendance"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="employee-annual-attendance"]');
            common.setTitle(localizer("Annual Attendance Report"));
            employeeAnnOther.layout();
            $('#btnExcel').exportDataToExcel();
            $('#btnPrint').bindPrintElementEvent(true);
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                            <form class="form-annual-search">
                                <div class="row collapse" id="data-collapse">
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Department")}" id="DepartmentId"></select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Service Type")}" id="ServiceTypeId"></select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Level")}" id="LevelId"></select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Designation")}" id="DesignationId">
                                            <option value="">${localizer('-- All --')}</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Year")}*" id="Year"  name="Year"></select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}*" id="OfficeId" name="OfficeId"></select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Employee")}*" id="EmployeeId" name="EmployeeId">
                                            <option value="">${localizer("-- Select office first --")}</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="form-group col-md-6" style="margin-top:22px">
                                        <button type="submit" id="submit" class="btn-sm btn btn-primary"><i class="fa fa-search"></i></button>`;
        if (permission.hasPermission('Administrator') || permission.hasPermission('OfficeAdministrator') || permission.hasPermission('DepartmentAdministrator')) {
            html += `
                                        <button type="button" class="btn-sm collapsed btn btn-default " data-toggle="collapse" data-target="#data-collapse" aria-expanded="false"><i class="fa fa-filter"></i> ${localizer("Additional search option")}</button>`;
        }
        html +=`                                       
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Yearly Report")}" class="btn-sm btn btn-default" id="btnExcel"><i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Yearly Report")}" class="btn-sm btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
                                    </div>
                                </div> 
                            </form>
                            <div class="formappend"></div>
                        </div>
                    </div>
                </div>`;
        common.setWorkspace(html);
        let bodyHtml = "";

        const tenantName = window.appConfig?.tenantName?.toLowerCase();

        if (tenantName === "nepalgunjmun") {
            bodyHtml =
                `<div class="row">
                <div class="col-lg-12">
                    <div class="wrapper wrapper-content animated fadeInDown no-margins no-padding padding-top-md">
                        <div id="divprint" class="ibox-content p-xl no-padding">
                            <div id="printpage" class="dataTable form-inline no-margins table-responsive">
                                <div class="table-responsive">
                                    <table class="table table-bordered table-condensed" style="border: 1px solid #000;border-collapse: collapse;">
                                        <thead>
                                            <tr>
                                                <td colspan="34" style="text-align:center">
                                                    <img src="/common/images/no-image.png" Id ="logo" style="width:50px;height:50px;"/>
                                                    <h5 id="reportTitle"></h5>
                                                    <h5 id="reportSub1"></h5>
                                                    <h6 id="reportSub2"></h6>
                                                    <h6 id="reportSub3"></h6>
                                                    <h6 id="reportAdd"></h6>
                                                    <h6>${localizer("Yearly Report")}</h6>
                                                    <h6><span id="selectedYear"></span> ${localizer("Year")}</h6>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td colspan="5"></td>
                                                <td colspan="5">${localizer("Year")} : <span id="year"></span></td>
                                                <td colspan="5">${localizer("Office")} : <span id="office"></span></td>
                                                <td colspan="5">${localizer("Service Type")} : <span id="service"></span></td>
                                                <td colspan="5">${localizer("Department")} : <span id="department"></span></td>
                                                <td colspan="5"></td>
                                            </tr>
                                            <tr>
                                                <td colspan="5"></td>
                                                <td colspan="5">${localizer("Level")} : <span id="level"></span></td>
                                                <td colspan="5">${localizer("Designation")} : <span id="designation"></span></td>
                                                <td colspan="5">${localizer("Employee")} : <span id="employee"></span></td>
                                                <td colspan="5"></td>
                                                <td colspan="5"></td>
                                            </tr>
                                        </thead>
                                    </table>
                                    <br />
                                    <div class="row leaveDetail" Id="leaveDetail"></div>
                                    <div class="row leaveDetail" Id="Attdetail"></div>
                                    <div class="row attDetail" Id="annualDetail"></div>

                                    <br />
                                    <br />
                                    <table class="table">
                                        <thead>
                                            <tr>
                                                <th colspan="7"></th>
                                                <th colspan="6">${localizer("Signature")} </th>
                                                <th colspan="6">${localizer("Signature")} </th>
                                                <th colspan="8"></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td colspan="7"></td>
                                                <td colspan="6">${localizer("Prepared/Printed by :")} ${rptfootNames.printName}</td>
                                                <td colspan="6">${localizer("Authenticator Name :")} <span id="rptApprover">${rptfootNames.authenticatorName}</span></td>
                                                <td colspan="8"></td>
                                            </tr>
                                            <tr>
                                                <td colspan="7"></td>
                                                <td colspan="6">${localizer("Designation")} : ${rptfootNames.printDesignation}</td>
                                                <td colspan="6">${localizer("Designation")} : <span id="rptApproverPost">${rptfootNames.authenticatorDesignation}</span></td>
                                                <td colspan="8"></td>
                                            </tr>
                                            <tr>
                                                <td colspan="7"></td>
                                                <td colspan="6">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                <td colspan="6">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                <td colspan="8"></td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;
        } else {
            bodyHtml =
                `<div class="row">
                <div class="col-lg-12">
                    <div class="wrapper wrapper-content animated fadeInDown no-margins no-padding padding-top-md">
                        <div id="divprint" class="ibox-content p-xl no-padding">
                            <div id="printpage" class="dataTable form-inline no-margins table-responsive">
                                <style type="text/css">
                                    @media print {
                                        body {
                                            margin-top: 200px;
                                        }
                                        .print-fixed {
                                            position: fixed;
                                            top: 0;
                                            left: 0;
                                        }
                                        #annualDetail .attAnnDetail {
                                            margin-top: 225px;
                                        }
                                    }
                                </style>
                                <div class="table-responsive">
                                    <table class="table table-bordered table-condensed print-fixed" style="border: 1px solid #000;border-collapse: collapse;">
                                        <thead>
                                            <tr>
                                                <td colspan="34" style="text-align:center">
                                                    <img src="/common/images/no-image.png" Id ="logo" style="width:50px;height:50px;"/>
                                                    <h5 id="reportTitle"></h5>
                                                    <h5 id="reportSub1"></h5>
                                                    <h6 id="reportSub2"></h6>
                                                    <h6 id="reportSub3"></h6>
                                                    <h6 id="reportAdd"></h6>
                                                    <h6>${localizer("Yearly Report")}</h6>
                                                    <h6><span id="selectedYear"></span> ${localizer("Year")}</h6>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td colspan="5"></td>
                                                <td colspan="5">${localizer("Year")} : <span id="year"></span></td>
                                                <td colspan="5">${localizer("Office")} : <span id="office"></span></td>
                                                <td colspan="5">${localizer("Service Type")} : <span id="service"></span></td>
                                                <td colspan="5">${localizer("Department")} : <span id="department"></span></td>
                                                <td colspan="5"></td>
                                            </tr>
                                            <tr>
                                                <td colspan="5"></td>
                                                <td colspan="5">${localizer("Level")} : <span id="level"></span></td>
                                                <td colspan="5">${localizer("Designation")} : <span id="designation"></span></td>
                                                <td colspan="5">${localizer("Employee")} : <span id="employee"></span></td>
                                                <td colspan="5"></td>
                                                <td colspan="5"></td>
                                            </tr>
                                        </thead>
                                    </table>
                                    <br />
                                    <div class="row leaveDetail" Id="leaveDetail"></div>
                                    <div class="row leaveDetail" Id="Attdetail"></div>
                                    <div class="row attDetail" Id="annualDetail"></div>

                                    <br />
                                    <br />
                                    <table class="table">
                                        <thead>
                                            <tr>
                                                <th colspan="7"></th>
                                                <th colspan="6">${localizer("Signature")} </th>
                                                <th colspan="6">${localizer("Signature")} </th>
                                                <th colspan="6">${localizer("Signature")} </th>
                                                <th colspan="8"></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td colspan="7"></td>
                                                <td colspan="6">${localizer("Computer Printer Name :")} ${rptfootNames.printName}</td>
                                                <td colspan="6">${localizer("Recommender Name :")} <span id="rptRecommender">${rptfootNames.recommenderName}</span></td>
                                                <td colspan="6">${localizer("Authenticator Name :")} <span id="rptApprover">${rptfootNames.authenticatorName}</span></td>
                                                <td colspan="8"></td>
                                            </tr>
                                            <tr>
                                                <td colspan="7"></td>
                                                <td colspan="6">${localizer("Designation")} : ${rptfootNames.printDesignation}</td>
                                                <td colspan="6">${localizer("Designation")} : <span id="rptRecommenderPost">${rptfootNames.recommenderDesignation}</span></td>
                                                <td colspan="6">${localizer("Designation")} : <span id="rptApproverPost">${rptfootNames.authenticatorDesignation}</span></td>
                                                <td colspan="8"></td>
                                            </tr>
                                            <tr>
                                                <td colspan="7"></td>
                                                <td colspan="6">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                <td colspan="6">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                <td colspan="6">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                <td colspan="8"></td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>`;

        }

         
        $('.formappend').append(bodyHtml);
        let leavelDetail =
            `<div class="col-md-12">
                <div class="table-responsive">
                    <table class="table table-sm table-hover table-striped table-bordered">
                        <thead class="text-black theadlist" data-list="LeaveType_Header">
                            <tr><th colspan="34"><h4 style="text-align:left">${localizer("Leave")}</h4></th></tr>
                            <tr>
                                <th colspan="5">${localizer("Leave Type")}</th>
                                <th colspan="5">${localizer("Opening Leave")}</th>
                                <th colspan="5">${localizer("Current Year Leave")}</th>
                                <th colspan="5">${localizer("Total Leave")}</th>
                                <th colspan="5">${localizer("Total Leave Taken")}</th>
                                <th colspan="5">${localizer("Remaining Leave")}</th>
                            </tr>
                        </thead>
                        <tbody data-list="LeaveType_List">
                            <tr>
                                <td colspan="34" center>${localizer("Record Not Found")}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>`;
        $('#leaveDetail').append(leavelDetail);


        let Attstatus = `<div class="col-md-12">
            <div class="table-responsive">
                <table class="table table-sm table-hover table-striped table-bordered">
                     <thead class="text-black theadlist" data-list="AttendanceStatus_Header">
                        <tr><th colspan="34"><h4 style="text-align:left">${localizer("Attandace Status")}</h4></th></tr>
                        <tr>
                            <th colspan="5">${localizer("Month")}</th>
                            <th colspan="5">${localizer("Present")}</th>
                            <th colspan="5">${localizer("Absent")}</th>
                            <th colspan="5">${localizer("WeekEnd")}</th>
                            <th colspan="5">${localizer("HomeLeave")}</th>
                            <th colspan="5">${localizer("Visit")}</th>
                            <th colspan="5">${localizer("Work From Home")}</th>
                        </tr>
                    </thead>
                       <tbody data-list="attendance-summary-body">
                            <tr>
                                <td colspan="34" center>${localizer("Record Not Found")}</td>
                            </tr>
                        </tbody>
                </table>
            </div>
        </div>`;
        $('#Attdetail').append(Attstatus);

        let annualDetail =
            `<div class="col-md-12">
                <div class="table-responsive attAnnDetail">
                    <table class="table table-sm table-hover table-striped table-bordered">
                        <thead class="text-black theadlist" data-list="AttendanceDetail_Header">
                            <tr><th><h4>${localizer("Attendance Summary")}</h4></th></tr>
                        </thead>
                        <tbody data-list="AttendanceDetail_List">
                            <tr>
                                <td center>${localizer("Record Not Found")}</td>
                            </tr>
                        </tbody>
                    
                    </table>
                </div>
            </div>`;
        $('#annualDetail').append(annualDetail);

        common.validateForm('.form-annual-search');

        $(".chosen-select").chosen({ width: "100%" });

        fiscalyear.get(function (response) {
            let options = `<option value ="">${localizer("-- Select --")}</option>`;
            (response || []).forEach(x => {
                options += `<option value="${x.Id}" ${x.IsActive ? 'selected' : response.length === 1 ? 'selected' : ''} data-start='${x.Start}'>${x.Name}</option>`;
            });
            $("#Year").html(options).trigger("change");
            $('#Year').trigger('chosen:updated');
        });

        $('#Year').on('change', function () {
            let val = $(this).val();
            if (val) {
                $('#selectedYear').html($('#Year option:selected').text());
            }
        });

        $('#Year, #OfficeId, #DepartmentId, #ServiceTypeId, #LevelId, #DesignationId').on('change', function () {
            let nYearValue = $('#Year').val();
            let officeId = $('#OfficeId').val();
            let departmentId = $('#DepartmentId').val();
            let serviceTypeId = $('#ServiceTypeId').val();
            let levelId = $('#LevelId').val();
            let designationId = $('#DesignationId').val();

            let changedId = $(this).attr('Id');

            if (changedId === 'LevelId') {
                designation.get(function (dgdata) {
                    $('#DesignationId').loadList({
                        source: (dgdata[0].DesignationDetail || []).filter(x => x.LevelId === parseInt(levelId)),
                        optionalLabel: localizer('-- All --')
                    });
                    $('#DesignationId').trigger('chosen:updated');
                })
            }

            if (changedId === 'Year') {
                office.get(function (response) {
                    $("#OfficeId").loadList({
                        source: response.OfficeDetail,
                    });
                    if (response.OfficeDetail !== null && response.OfficeDetail.length === 1) {
                        $("#OfficeId option:eq(1)").attr("selected", "selected");
                        $('#OfficeId').trigger('chosen:updated');
                        $('#OfficeId').trigger('change');
                    }
                }, null, null, nYearValue, null);
            }


            if (!(nYearValue) || !(officeId)) {
                $('#EmployeeId').empty();
                $('#EmployeeId').append($('<option>', { value: '', text: localizer('-- Select office first --') }, '</option>'))
                $('#EmployeeId').trigger('chosen:updated');
                return false;
            }
            $.ajax({
                url: rootPath + "hrm/employee/LoadEmployeeDropdown",
                data: { nYearValue: nYearValue, officeId: officeId, departmentId: departmentId, serviceTypeId: serviceTypeId, levelId: levelId, designationId: designationId },
                success: function (response) {
                    common.parseResponse(response, function (response) {
                        $('#EmployeeId').loadList({
                            source: response,
                            employeeDD: true,
                            optionalLabel: response.length === 0 ? localizer('-- No employee found --') : response.length === 1 ? false : localizer('-- Select --')
                        })
                        if (response.length === 1) {
                            $('#EmployeeId option:eq(1)').attr('selected', 'selected');
                            $('#EmployeeId').trigger('chosen:updated');
                        }
                    });
                }
            })
        });

        department.get(function (response) {
            $("#DepartmentId").loadList({
                source: response,
                optionalLabel: localizer('-- All --')
            });
        });

        commonCall.setupOfficeDepartmentFilter('#OfficeId', '#DepartmentId');


        serviceType.get(function (response) {
            $("#ServiceTypeId").loadList({
                source: response[0].ServiceTypeDetail,
                optionalLabel: localizer('-- All --')
            });
        });

        level.get(function (response) {
            $("#LevelId").loadList({
                source: response,
                optionalLabel: localizer('-- All --')
            });
        });

        //office.get(function (response) {
        //    $("#OfficeId").loadList({
        //        source: response.OfficeDetail,
        //    });
        //    if (response.OfficeDetail.length === 1) {
        //        $("#OfficeId option:eq(1)").attr("selected", "selected");
        //        $('#OfficeId').trigger('chosen:updated');
        //        $('#OfficeId').trigger('change');
        //    }
        //});

        $('.form-annual-search').getReportData({
            url: rootPath + 'hrm/report/getannualotherreport',
            method: 'post',
            beforeSend: function () {
                
                var year = $("#Year").val();
                var officeId = $("#OfficeId").val();
                var employeeId = $("#EmployeeId").val();
                if (!(year) || !(officeId) || !(employeeId)) {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: `<h4>${localizer("Please select year, office and employee!")}</h4>`
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            onSuccess: function (response) {
                
                common.parseResponse(response, function (response) {
                    let empBasicDetail = response[0].BasicDetail[0];
                    ////Header
                    $("#logo").attr('src', getFinalfilePath(empBasicDetail.Logo));
                    $("#reportTitle").text(empBasicDetail.ReportTitle);
                    $("#reportSub1").text(empBasicDetail.ReportSub1);
                    $("#reportSub2").text(empBasicDetail.ReportSub2);
                    $("#reportSub3").text(empBasicDetail.ReportSub3);
                    $("#reportAdd").text(empBasicDetail.ReportAdd);
                    $("#selectedYear, #year").text($("#Year :selected").text());
                    $("#employee").text(empBasicDetail.EmployeeName + ' [' + empBasicDetail.EmployeeNo + ']');
                    $("#office").text(empBasicDetail.OfficeName);
                    $("#department").text(empBasicDetail.DepartmentName);
                    $("#service").text(empBasicDetail.ServiceName);
                    $("#level").text(empBasicDetail.LevelName);
                    $("#designation").text(empBasicDetail.DesignationName);
                    $("#rptRecommender").text(empBasicDetail.RptRecommender);
                    $("#rptRecommenderPost").text(empBasicDetail.RptRecommenderPost);
                    $("#rptApprover").text(empBasicDetail.RptApprover);
                    $("#rptApproverPost").text(empBasicDetail.RptApproverPost);

                    let leaveHtml = ``;
                    let empLeaveDetail = response[0].LeaveDetail;
                    if (empLeaveDetail === null) {
                        leaveHtml +=
                            `<tr>
                                <td colspan="34" center>${localizer('Record Not Found')}</td>
                            <tr>`;
                    }
                    else {
                        for (let ld = 0; empLeaveDetail[ld]; ld++) {
                            let Remaining = empLeaveDetail[ld].Total - empLeaveDetail[ld].LeaveTaken
                            leaveHtml +=
                                `<tr>
                                    <td colspan="5">${empLeaveDetail[ld].Leavetype}</td>
                                    <td colspan="5">${empLeaveDetail[ld].Opening}</td>
                                    <td colspan="5">${empLeaveDetail[ld].Current}</td>
                                    <td colspan="5">${empLeaveDetail[ld].Total}</td>
                                    <td colspan="5">${empLeaveDetail[ld].LeaveTaken}</td>
                                    <td colspan="5">${Remaining}</td>
                                </tr>`;
                        }
                    }
                    $('[data-list="LeaveType_List"]').html(leaveHtml);

                   
                    //let attsum = ``;
                    //let attandancestat = resposne[0].MonthlySummary;
                    let summaryHtml = '';
                    let attandancestat = response[0].MonthlySummary; 
                    let totalPresent = 0;
                    let totalAbsent = 0;
                    let totalVisit = 0;
                    let totalHomeLeave = 0;
                    let totalWeekEnd = 0;
                    let totalWorkFromHome = 0;
                    if (attandancestat && attandancestat.length > 0) {
                        for (let i = 0; i < attandancestat.length; i++) {
                            let item = attandancestat[i];
                            let present = Number(item.TotalPresent || 0);
                            let absent = Number(item.TotalAbsent || 0);
                            let visit = Number(item.Visit || 0);
                            let homeLeave = Number(item.HouseLeave || 0);
                            let Weekend = Number(item.Weekend || 0);
                            let WorkFromHome = Number(item.WorkFromHome || 0);
                            totalPresent += present;
                            totalAbsent += absent;
                            totalVisit += visit;
                            totalHomeLeave += homeLeave;
                            totalWeekEnd += Weekend;
                            totalWorkFromHome += WorkFromHome;
                            summaryHtml += `
                                <tr>
                                    <td colspan="5">${item.MonthName}</td>
                                    <td colspan="5">${present}</td>
                                    <td colspan="5">${absent}</td>
                                    <td colspan="5">${Weekend}</td>
                                    <td colspan="5">${homeLeave}</td>
                                    <td colspan="5">${visit}</td>
                                    <td colspan="5">${WorkFromHome}</td>
                                </tr>`;
                         
                          
                        }
                        summaryHtml += `
                                    <tr style="font-weight:bold; background-color:#f5f5f5;">
                                     <td colspan="5">${localizer("Total")}</td>
                                      <td colspan="5">${totalPresent}</td>
                                     <td colspan="5">${totalAbsent}</td>
                                     <td colspan="5">${totalWeekEnd}</td>
                                     <td colspan="5">${totalHomeLeave}</td>
                                     <td colspan="5">${totalVisit}</td>
                                     <td colspan="5">${totalWorkFromHome}</td>
                                    </tr> `;
                    } else {
                        summaryHtml = `
                            <tr>
                                <td colspan="34" style="text-align:center;">${localizer("Record Not Found")}</td>
                            </tr>`;
                    }

                    $('[data-list="attendance-summary-body"]').html(summaryHtml);
                    let attendanceHeader = ``;
                    let attendanceBody = ``;
                    let attendanceFooter = ``;
                    let empAttDetail = response[0].AttendanceDetail;
                    attendanceHeader += `<tr><th colspan="34"><h4 style="text-align:left">${localizer("Attendance Summary")}</h4></th></tr>`;
                    attendanceHeader += `<tr>`;
                    //attendanceHeader += `<th center>${localizer("S.N.")}</th>`;
                    attendanceHeader += `<th center>${localizer("Month")}</th>`;
                    for (var i = 1; i <= 32; i++) {
                        attendanceHeader += '<th>' + i + '</th>';
                    }
                    attendanceHeader += '</tr>';
                    $('[data-list="AttendanceDetail_Header"]').html(attendanceHeader);

                    var attnYearlyRptData = Enumerable.from(empAttDetail).groupBy(function (x) { return dateMiti.getMonthName(x.Date); }).select(function (x) {
                        return {
                            key: Enumerable.from(empAttDetail).firstOrDefault(x1 => dateMiti.getMonthName(x1.Date) === x.key()).Date,
                            data: Enumerable.from(empAttDetail).where(x1 => dateMiti.getMonthName(x1.Date) === x.key()).toArray()
                        };
                    }).toArray();
                    let sno = 1;

                    attnYearlyRptData.forEach(function (attendance) {
                        attendanceBody += '<tr>';
                        //attendanceBody += '<td>' + sno + '</td>';
                        attendanceBody += '<td><b>' + dateMiti.getMonthName(attendance.key) + '</b></td>';
                        for (var i = 1; i <= 32; i++) {
                            var log = Enumerable.from(attendance.data).firstOrDefault(x => dateMiti.getMitiDay(x.Date) === i);
                            if (log) {
                                //    log.forEach(function (detail) {
                             
                                let attn_status = log.Status.split('_');
                                let attn_num = attn_status[0];
                                let attn_stat = attn_status[2];
                                let attn_stat_color = attn_status[3];
                                let attn_value = log.CheckIn == '' ? attn_stat : log.CheckIn + '</br>' + log.CheckOut + '</br>' + calculateWorkTime(log.WorkedHour, false, true);

                                attendanceBody += `<td style="background-color:${attn_stat_color}">${attn_value}</td>`;
                                //    });
                            }
                        }
                        attendanceBody += '</tr>';
                        sno++;
                    });
                    var reportLegend = response?.[0]?.legend ?? [];
                    for (let i = 0; i <= Math.floor(reportLegend.length / 10); i++) {
                        attendanceFooter += '<tr>';
                        //attendanceFooter += '<th colspan="2"></th>';
                        attendanceFooter += '<th colspan="1"></th>';

                        for (let l = 0; l < 10 && reportLegend[(i * 10) + l]; l++) {
                            let item = reportLegend[(i * 10) + l];
                            let legend_values = item.title.split('_');

                            attendanceFooter += `
                            <th colspan="3" style="background:${legend_values[3]};">
                                ${localizer(legend_values[1])} = ${legend_values[2]}
                            </th>`;
                        }
                        attendanceFooter += '</tr>';
                    }
                    $('[data-list="AttendanceDetail_List"]').html(attendanceBody + attendanceFooter);

                    
                    //attendanceFooter += '<tr>';
                    //attendanceFooter += '<th colspan="2"></th>'
                    //let reportLegend = response[0].legend;
                    //reportLegend.forEach(function (l) {
                    //    var legend_values = l.title.split('_');
                    //    attendanceFooter += `<th colspan="3" style="background:${legend_values[3]};">${localizer(legend_values[1])} = ${legend_values[2]} </th>`;
                    //});

                    //attendanceFooter += '</tr>';
                    //$('[data-list="AttendanceDetail_Footer"]').html(attendanceFooter);

                    //var reportLegend = response[0].legend;
                    //for (let i = 0; i <= Math.floor(reportLegend.length / 10); i++) {
                    //    attendanceFooter += '<tr>';
                    //    //attendanceFooter += '<th colspan="2"></th>';
                    //    attendanceFooter += '<th colspan="1"></th>';
                    //    for (let l = 0; reportLegend[(i * 10) + l]; l++) {
                    //        if (l == 10)
                    //            break;
                    //        var legend_title = reportLegend[(i * 10) + l].title;
                    //        var legend_values = legend_title.split('_');
                    //        attendanceFooter += `<th colspan="3" style="background:${legend_values[3]};">${localizer(legend_values[1])} = ${legend_values[2]} </th>`;
                    //    }
                    //    attendanceFooter += '</tr>';
                    //}
                    //$('[data-list="AttendanceDetail_Footer"]').html(attendanceFooter);

                });
                hideLoader();
            }
        });

    }
}
$(document).ready(function () {
    employeeAnnOther.init();
});