var employeeAttendanceReport = {
    data: [],
    grid: null,
    //RWHSApp: false,
    init: function () {
        $(document).on('click', '[data-nav="employee-attendance-report"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="employee-attendance-report"]');
            common.setTitle(localizer('Employee Attendance Report'));
            globalSetting.get(function (data) {
                //department.RWHSApp = data.IsRptWorkingHourSummaryApplicable;
                employeeAttendanceReport.layout(data.IsRptWorkingHourSummaryApplicable);
                $('#btnExcel').exportDataToExcel();
                $('#btnPrint').bindPrintElementEvent();
            })
        });
    },
    //employeeMonthlyAttendance
    layout: function (RWHSApp) {
        let html =
            `<div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                            <form class="form-attendance-search">
                                <div class="row">
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Year")}*" id="Year"  name="Year"></select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Month")}*" id="Month" name="Month"></select>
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
                                        <button type="submit" id="submit" class="btn-sm btn btn-primary"><i class="fa fa-search"></i></button>
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Monthly Attendance Report")}" class="btn-sm btn btn-default" id="btnExcel"><i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Monthly Attendance Report")}" class="btn-sm btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
                                    </div>
                                </div> 
                            </form>
                            <div class="formappend">
                            </div>
                        </div>
                    </div>
                </div>`;
        common.setWorkspace(html);

        let bodyHtml =
            `<div class="row">
                <div class="col-lg-12">
                    <div class="wrapper wrapper-content animated fadeInDown no-margins no-padding padding-top-md">
                        <div id="divprint" class="ibox-content p-xl no-padding">
                            <div id="printpage" class="dataTable form-inline no-margins table-responsive">
                                <div class="table-responsive">
                                    <table class="table table-bordered table-condensed" style="border: 1px solid #CCC;border-collapse: collapse;">
                                        <thead>
                                            <tr>
                                                <td colspan="10" style="text-align:center">
                                                    <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;"/>
                                                    <h4 id="reportTitle"></h4>
                                                    <h4 id="reportSub1"></h4>
                                                    <h5 id="reportSub2"></h5>
                                                    <h5 id="reportSub3"></h5>
                                                    <h5 id="reportAdd"></h5>
                                                    <h5>${localizer("Monthly Attendance Report")}</h5>
                                                    <h5>${localizer("Employee Attendance")} - <span id="fromdate"></span> ${localizer("Date From")} <span id="todate"></span>${localizer("Date To")}</h5>
                                                </td>
                                            </tr>

                                            <tr>
                                                <td colspan="3">${localizer("Employee")} : <span id="employee"></span></td>
                                                <td colspan="3">${localizer("Department")} : <span id="department"></span></td>
                                                <td colspan="3">${localizer("Level")} : <span id="level"></span></td>
                                                <td colspan="3">${localizer("Designation")} : <span id="designation"></span></td>
                                            </tr>
                                    </table>

                                    <div class="row" Id="attendanceDetail"></div>
                                            
                                    <br />
                                    <div class="row">
                                        <div class="col-md-8" Id="leaveDetail"></div>
                                        <div class="col-md-4" Id="visitDetail"></div>
                                    </div>
                                            
                                    <br />
                                    <div class="row" Id="attendanceSummary"></div>`;
        if (RWHSApp) {
            bodyHtml += `
                                    <br />
                                    <div class="row" Id="attendanceWorkinghourSummary"></div>`;
        }
        const tenantName = window.appConfig?.tenantName?.toLowerCase();

        if (tenantName === "nepalgunjmun") {    
            bodyHtml += `
                                    <br /><br />
                                    <table id="dtDailyAttendance" class="table" >
                                        <thead>
                                            <tr>
                                                <th colspan="4">${localizer("Signature")} </th>
                                                <th colspan="4">${localizer("Signature")} </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td colspan="4">${localizer("Prepared/Printed by :")} ${rptfootNames.printName}</td>
                                                <td colspan="4">${localizer("Authenticator Name :")} <span id="rptApprover">${rptfootNames.authenticatorName}</span></td>
                                            </tr>
                                            <tr>
                                                <td colspan="4">${localizer("Designation")} : ${rptfootNames.printDesignation}</td>
                                                <td colspan="4">${localizer("Designation")} : <span id="rptApproverPost">${rptfootNames.authenticatorDesignation}</span></td>
                                            </tr>
                                            <tr>
                                                <td colspan="4">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                <td colspan="4">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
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
            bodyHtml += `
                                    <br /><br />
                                    <table id="dtDailyAttendance" class="table" >
                                        <thead>
                                            <tr>
                                                <th colspan="3">${localizer("Signature")} </th>
                                                <th colspan="3">${localizer("Signature")} </th>
                                                <th colspan="3">${localizer("Signature")} </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td colspan="3">${localizer("Computer Printer Name :")} ${rptfootNames.printName}</td>
                                                <td colspan="3">${localizer("Recommender Name :")} <span id="rptRecommender">${rptfootNames.recommenderName}</span></td>
                                                <td colspan="3">${localizer("Authenticator Name :")} <span id="rptApprover">${rptfootNames.authenticatorName}</span></td>
                                            </tr>
                                            <tr>
                                                <td colspan="3">${localizer("Designation")} : ${rptfootNames.printDesignation}</td>
                                                <td colspan="3">${localizer("Designation")} : <span id="rptRecommenderPost">${rptfootNames.recommenderDesignation}</span></td>
                                                <td colspan="3">${localizer("Designation")} : <span id="rptApproverPost">${rptfootNames.authenticatorDesignation}</span></td>
                                            </tr>
                                            <tr>
                                                <td colspan="3">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                <td colspan="3">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                <td colspan="3">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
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

        let attendanceDetail =
            `<div class="col-md-12">
                <div class="row">
                    <div class="col-md-12">
                        <h4>${localizer("Attendance Summary")}</h4>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table table-sm table-hover table-striped table-bordered">
                        <thead class="text-black theadlist" data-list="AttendanceDetail_Header_List">
                            <tr>
                                <th>${localizer("Total")}</th>
                                <th>${localizer("Present")}</th>
                                <th>${localizer("Absent")}</th>
                                <th>${localizer("Leave")}</th>
                                <th>${localizer("Visit")}</th>
                                <th id="fSec" style="display:none;">${localizer("Field")}</th>
                                <th>${localizer("Holiday")}</th>
                                <th>${localizer("WeekEnd")}</th>
                            </tr>
                        </thead>
                        <tbody data-list="AttendanceDetail_List">
                            <tr>
                                <td colspan="8" center>${localizer("Record Not Found")}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>`;
        $('#attendanceDetail').append(attendanceDetail);

        let leaveDetail =
            `<div class="row">
                <div class="col-md-12">
                    <div class="row">
                        <div class="col-md-12">
                            <h4>${localizer("Leave")}</h4>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="table table-sm table-hover table-striped table-bordered">
                            <thead class="text-black theadlist" data-list="LeaveType_Header">
                                <tr>
                                    <th>${localizer("Leave Type")}</th>
                                    <th>${localizer("Opening Leave")}</th>
                                    <th>${localizer("Current Year Leave")}</th>
                                    <th>${localizer("Total Leave")}</th>
                                    <th>${localizer("Total Leave Taken")}</th>
                                    <th>${localizer("Remaining Leave")}</th>
                                </tr>
                            </thead>
                            <tbody data-list="LeaveType_List">
                                <tr>
                                    <td colspan="6" center>${localizer("Record Not Found")}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>`;
        $('#leaveDetail').append(leaveDetail);

        let visitDetail =
            `<div class="row">
                            <div class="col-md-12">
                                <div class="row">
                                    <div class="col-md-12">
                                        <h4>${localizer("Visit")}</h4>
                                    </div>
                                </div>
                                <div class="table-responsive">
                                    <table class="table table-sm table-hover table-striped table-bordered">
                                        <thead class="text-black theadlist" data-list="VisitType_Header">
                                            <tr>
                                                <th>${localizer("Visit Type")}</th>
                                                <th>${localizer("Total")}</th>
                                            </tr>
                                        </thead>
                                        <tbody data-list="VisitType_List">
                                            <tr>
                                                <td colspan="2" center>${localizer("Record Not Found")}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>`;
        $('#visitDetail').append(visitDetail);

        let attendanceSummary =
            `<div class="col-md-12">
                <div class="row">
                    <div class="col-md-12">
                        <h4>${localizer("Attendance List")}</h4>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table table-sm table-hover table-striped table-bordered" id="AttendanceTable">
                        <thead class="text-black theadlist" data-list="Attendance_Header_List" >
                            <tr>
                                <th rowspan="2">${localizer("Miti")}</th>
                                <th rowspan="2">${localizer("Day")}</th>
                                <th rowspan="2" Center>${localizer("Shift")}</th>
                                <th colspan="2" Center>${localizer("Time")}</th>
                                <th colspan="2" Center>${localizer("Remarks")}</th>
                                <th rowspan="2">${localizer("Total Hour Worked")}</th>
                                <th rowspan="2">${localizer("Remarks")}</th>
                            </tr>
                            <tr>
                                <th>${localizer("In")}</th>
                                <th>${localizer("Out")}</th>
                                <th>${localizer("In")}</th>
                                <th>${localizer("Out")}</th>
                            </tr>
                        </thead>
                        <tbody data-list="Attendance_List" class="MonthlyAttendanceList">
                            <tr>
                                <td colspan="9" center>${localizer("Record Not Found")}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>`;
        $('#attendanceSummary').append(attendanceSummary);

        if (RWHSApp) {
            let attendanceWorkinghourSummary =
                `<div class="col-md-12">
                    <div class="row">
                        <div class="col-md-12">
                            <h4>${localizer("Working Time Calulation Details")}</h4>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table class="table table-sm table-hover table-striped table-bordered">
                            <thead class="text-black theadlist">
                                <th Center>${localizer("Early In")}</th>
                                <th Center>${localizer("Late In")}</th>
                                <th Center>${localizer("Eary Out")}</th>
                                <th Center>${localizer("Late Out")}</th>
                                <th Center>${localizer("Sum Worked Hour")}</th>
                            </thead>
                            <tbody data-list="WorkingHour_List" class="MonthlyAttendanceList">
                                <tr>
                                    <td colspan="5" center>${localizer("Record Not Found")}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>`;

            $('#attendanceWorkinghourSummary').append(attendanceWorkinghourSummary);
        }


        common.validateForm('.form-attendance-search');

        $(".chosen-select").chosen({ width: "100%" });

        let nMonth = dateMiti.getMonth();

        fiscalyear.get(function (response) {
            let options = `<option value ="">${localizer("-- Select --")}</option>`;
            (response || []).forEach(x => {
                options += `<option value="${x.Id}" ${x.IsActive ? 'selected' : response.length === 1 ? 'selected' : ''} data-start='${x.Start}'>${x.Name}</option>`;
            });
            $("#Year").html(options).trigger("change");
            $('#Year').trigger('chosen:updated');

        });

        $('#Year').on('change', function () {
            let yearVal = $(this).val();
            if (yearVal) {
                let startDate = $('#Year option:selected').attr("data-start");
                let month = startDate.split('-')[1];
                common.getMonthList('#Month', nMonth, '-- Select --', month);
                $('#Month').trigger('chosen:updated');
            }
        });

        $('#Year, #Month, #OfficeId').on('change', function () {
            let nYearValue = $('#Year').val();
            let nMonthValue = $('#Month').val();
            let officeId = $('#OfficeId').val();
            let changedId = $(this).attr('Id');

            if (changedId === 'Year' || changedId === 'Month') {
                office.get(function (response) {
                    const hasOfficeInSelectedTime = response.OfficeDetail.some(office => office.Id == $("#OfficeId").val())
                    if (!hasOfficeInSelectedTime) {
                        $("#OfficeId").loadList({
                            source: response.OfficeDetail,
                        });
                        if (response.OfficeDetail !== null && response.OfficeDetail.length === 1) {
                            $("#OfficeId option:eq(1)").attr("selected", "selected");
                            $('#OfficeId').trigger('chosen:updated');
                            $('#OfficeId').trigger('change');
                        }
                    }
                }, null, null, nYearValue, nMonthValue);
            }

            if (!(nYearValue) || !(nMonthValue) || !(officeId)) {
                $('#EmployeeId').empty();
                $('#EmployeeId').append($('<option>', { value: '', text: localizer('-- Select office first --') }, '</option>'))
                $('#EmployeeId').trigger('chosen:updated');
                return false;
            }
            if ($("#EmployeeId").val() == '')
                $.ajax({
                    url: rootPath + "hrm/employee/LoadEmployeeDropdown",
                    data: { nYearValue: nYearValue, nMonthValue: nMonthValue, officeId: officeId },
                    success: function (response) {
                        common.parseResponse(response, function (response) {
                            const hasEmployeeInMonth = response.some(employee => employee.Id === $("#EmployeeId"))
                            if (!hasEmployeeInMonth) {
                                $('#EmployeeId').loadList({
                                    source: response,
                                    employeeDD: true,
                                    optionalLabel: response.length === 0 ? localizer('-- No employee found --') : response.length === 1 ? false : localizer('-- Select --')
                                })
                                if (response.length === 1) {
                                    $('#EmployeeId option:eq(1)').attr('selected', 'selected');
                                    $('#EmployeeId').trigger('chosen:updated');
                                }
                            }
                        });
                    }
                })
        });

        $('.form-attendance-search').getReportData({
            beforeSend: function () {
                var year = $("#Year").val();
                var month = $("#Month").val();
                var officeId = $("#OfficeId").val();
                var employeeid = $("#EmployeeId").val();
                if (year === "" || officeId === "" || month === "" || employeeid === "") {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: `<h4>${localizer("Please select year, month, office and employee!")}</h4>`
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            url: rootPath + 'hrm/report/getemployeeattendancereport',
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {

                    let fvApp = response[0].Permission[0].FVApp;
                    let WHSApp = response[0].Permission[0].WHSApp;
                    if (fvApp) {
                        $("#fSec").show();
                    }
                    let data = response[0].employeeAttendanceReport[0];
                    //Header
                    $("#logo").attr('src', getFinalfilePath(data.BasicDetail[0].Logo));
                    $("#reportTitle").text(data.BasicDetail[0].ReportTitle);
                    $("#reportSub1").text(data.BasicDetail[0].ReportSub1);
                    $("#reportSub2").text(data.BasicDetail[0].ReportSub2);
                    $("#reportSub3").text(data.BasicDetail[0].ReportSub3);
                    $("#reportAdd").text(data.BasicDetail[0].ReportAdd);
                    $("#fromdate").text(dateMiti.getMiti(data.BasicDetail[0].FromDate));
                    $("#todate").text(dateMiti.getMiti(data.BasicDetail[0].ToDate));
                    $("#employee").text(data.BasicDetail[0].EmployeeName + ' [' + data.BasicDetail[0].EmployeeNo + ']');
                    $("#department").text(data.BasicDetail[0].DepartmentName);
                    $("#level").text(data.BasicDetail[0].LevelName);
                    $("#designation").text(data.BasicDetail[0].DesignationName);
                    $("#rptRecommender").text(data.BasicDetail[0].RptRecommender);
                    $("#rptRecommenderPost").text(data.BasicDetail[0].RptRecommenderPost);
                    $("#rptApprover").text(data.BasicDetail[0].RptApprover);
                    $("#rptApproverPost").text(data.BasicDetail[0].RptApproverPost);

                    let attendanceHtml =
                        `<tr>
                            <td>${data.AttendanceDetail[0].Day}</td>
                            <td>${data.AttendanceDetail[0].Present}</td>
                            <td>${data.AttendanceDetail[0].Absent}</td>
                            <td>${data.AttendanceDetail[0].Leave}</td>
                            <td>${data.AttendanceDetail[0].Visit}</td>`;
                    if (fvApp) {
                        attendanceHtml += `<td>${data.AttendanceDetail[0].Field}</td>`;
                    }
                    attendanceHtml += `
                            <td>${data.AttendanceDetail[0].Holiday}</td>
                            <td>${data.AttendanceDetail[0].WeekOff}</td>
                        </tr>`;
                    $('[data-list= "AttendanceDetail_List"]').html(attendanceHtml);

                    let leaveHtml = ``;
                    let leaveData = Enumerable.from(data.LeaveDetail).toArray();
                    if (leaveData === null) {
                        leaveHtml +=
                            `<tr>
                                <td colspan="6" center>${localizer('Record Not Found')}</td>
                            <tr>`;
                    }
                    else {
                        let leaveDataCount = leaveData.length;
                        for (let ld = 0; ld < leaveDataCount; ld++) {
                            let Remaining = leaveData[ld].Total - leaveData[ld].LeaveTaken
                            leaveHtml +=
                                `<tr>
                                    <td>${leaveData[ld].Leavetype}</td>
                                    <td>${leaveData[ld].Opening}</td>
                                    <td>${leaveData[ld].Current}</td>
                                    <td>${leaveData[ld].Total}</td>
                                    <td>${leaveData[ld].LeaveTaken}</td>
                                    <td>${Remaining}</td>
                                </tr>`;
                        }
                    }
                    $('[data-list="LeaveType_List"]').html(leaveHtml);

                    let visitHtml = ``;
                    let visitData = Enumerable.from(data.VisitDetail).toArray();
                    if (visitData === null) {
                        visitHtml +=
                            `<tr>
                                <td colspan="2" center>${localizer('Record Not Found')}</td>
                            <tr>`;
                    }
                    else {
                        let visitDataCount = visitData.length;
                        for (let vd = 0; vd < visitDataCount; vd++) {
                            visitHtml +=
                                `<tr>
                                    <td>${visitData[vd].VisitType}</td>
                                    <td>${visitData[vd].VisitTaken}</td>
                                <tr>`;
                        }
                    }
                    $('[data-list="VisitType_List"]').html(visitHtml);

                    let attSummaryHtml = ``;
                    let ieMin = 0;
                    let ilMin = 0;
                    let oeMin = 0;
                    let olMin = 0;
                    let sumWorkHR = 0;
                    let attSummaryData = Enumerable.from(data.AttendanceSummary).toArray();
                    if (attSummaryData === null) {
                        attSummaryHtml +=
                            `<tr>
                                <td colspan="9" center>${localizer('Record Not Found')}</td>
                            </tr>`;
                    }
                    else {
                        let attSummDataCount = attSummaryData.length;
                        for (let asd = 0; asd < attSummDataCount; asd++) {
                            let txtCheckInRemarks = '';
                            let txtCheckOutRemarks = '';

                            let statusData = (attSummaryData[asd].Status).split('_');
                            let status = statusData[0];
                            let text = statusData[1];
                            var color;
                            switch (status) {
                                case '0':
                                case '4':
                                case '5':
                                case '6':
                                case '14':
                                case '15':
                                case '16':
                                case '17':
                                case '18':
                                    color = '#7F8C8D';
                                    break;
                                case '1':
                                case '2':
                                case '3':
                                    color = '#45B39D';
                                    break;
                                case '8':
                                    color = '#23C6C8';
                                    break;
                                case '9':
                                    color = '#F8AC59';
                                    break;
                                case '10':
                                    color = '#52BE80';
                                    break;
                                case '11':
                                    color = '#0E9AEF';
                                    break;
                                case '13':
                                    color = '#CFCB06';
                                    break;
                                default:
                                    color = '';
                                    break;

                            }

                            if (attSummaryData[asd].CheckInRemarks !== null) {
                                let CheckInRemarksData = (attSummaryData[asd].CheckInRemarks).split('_');
                                txtCheckInRemarks = CheckInRemarksData[0];
                                if (WHSApp) {
                                    if (CheckInRemarksData[1] === 'IE' && status !== '10') {
                                        ieMin += parseInt(CheckInRemarksData[2]);
                                    }
                                    if (CheckInRemarksData[1] === 'IL' && status !== '10') {
                                        ilMin += parseInt(CheckInRemarksData[2]);
                                    }
                                }
                            }
                            if (attSummaryData[asd].CheckOutRemarks !== null) {
                                let CheckOutRemarksData = (attSummaryData[asd].CheckOutRemarks).split('_');
                                txtCheckOutRemarks = CheckOutRemarksData[0];
                                if (WHSApp) {
                                    if (CheckOutRemarksData[1] === 'OE' && status !== '10') {
                                        oeMin += parseInt(CheckOutRemarksData[2]);
                                    }
                                    if (CheckOutRemarksData[1] === 'OL' && status !== '10') {
                                        olMin += parseInt(CheckOutRemarksData[2]);
                                    }
                                }
                            }

                            let workHR = calculateWorkTime(attSummaryData[asd].WorkedHour)
                            let weekName = common.getWeek(attSummaryData[asd].WeekDay);

                            if (WHSApp) {
                                sumWorkHR += attSummaryData[asd].WorkedHour;
                            }

                            attSummaryHtml +=
                                `<tr style="background-color:${color}">
                                    <td>${dateMiti.getMiti(attSummaryData[asd].Date)}</td>
                                    <td>${weekName}</td>
                                    <td>${attSummaryData[asd].ShiftTime}</td>
                                    <td>${attSummaryData[asd].CheckIn == null ? '' : attSummaryData[asd].CheckIn}</td>
                                    <td>${attSummaryData[asd].CheckOut == null ? '' : attSummaryData[asd].CheckOut}</td>
                                    <td>${status !== '10' ? txtCheckInRemarks : ''}<br/>
                                        <span>${attSummaryData[asd].InRemarks}  </span>
                                    </td>
                                    <td>${status !== '10' ? txtCheckOutRemarks : ''}<br/>
                                        <span>${attSummaryData[asd].OutRemarks}  </span>
                                    </td>
                                    <td>${workHR}</td>
                                    <td>${text}</td>
                                </tr>`;
                        }
                    }
                    $('[data-list="Attendance_List"]').html(attSummaryHtml);

                    if (WHSApp) {
                        let ieHrs = parseInt(ieMin / 60);
                        let ieMins = ieMin % 60;
                        let txtIEMin = ieHrs > 0 ? ieHrs + ` घन्टा ` : "";
                        txtIEMin += ieMins > 0 ? ieMins + ` मिनेट ` : "";
                        txtIEMin += ieMin > 0 ? ` छिटो आएको` : "";

                        let ilHrs = parseInt(ilMin / 60);
                        let ilMins = ilMin % 60;
                        let txtILMin = ilHrs > 0 ? ilHrs + ` घन्टा ` : "";
                        txtILMin += ilMins > 0 ? ilMins + ` मिनेट ` : "";
                        txtILMin += ilMin > 0 ? ` ढिलो आएको` : "";

                        let oeHrs = parseInt(oeMin / 60);
                        let oeMins = oeMin % 60;
                        let txtOEMin = oeHrs > 0 ? oeHrs + ` घन्टा ` : "";
                        txtOEMin += oeMins > 0 ? oeMins + ` मिनेट ` : "";
                        txtOEMin += oeMin > 0 ? ` छिटो गएको` : "";

                        let olHrs = parseInt(olMin / 60);
                        let olMins = olMin % 60;
                        let txtOLMin = olHrs > 0 ? olHrs + ` घन्टा ` : "";
                        txtOLMin += olMins > 0 ? olMins + ` मिनेट ` : "";
                        txtOLMin += olMin > 0 ? ` ढिलो गएको` : "";

                        let attWHSummaryHtml =
                            `<tr>
                                <td Center>${txtIEMin}</td>
                                <td Center>${txtILMin}</td>
                                <td Center>${txtOEMin}</td>
                                <td Center>${txtOLMin}</td>
                                <td Center>${calculateWorkTime(sumWorkHR)}</td>
                            </tr>`;
                        $('[data-list="WorkingHour_List"]').html(attWHSummaryHtml);
                    }
                });
                hideLoader();
            }
        });
    }
};

$(document).ready(function () {
    employeeAttendanceReport.init();
});

