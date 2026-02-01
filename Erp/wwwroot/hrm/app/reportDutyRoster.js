////var employeeDutyRosterReport = {
////    data: [],
////    grid: null,
////    init: function () {
////        $(document).on('click', '[data-nav="employee-dutyroster-report"]', function (e) {
////            e.preventDefault();
////            common.activateNav('[data-nav="employee-dutyroster-report"]');
////            common.setTitle(localizer('Employee Duty Roster Report'));
////            employeeDutyRosterReport.layout();
////            $('#btnExcel').exportDataToExcel();
////            $('#btnPrint').bindPrintElementEvent();
////
////        });
////    },
////    layout: function () {
////        let html =
////            `<div class="row sub-module-container">
////                    <div class="col-md-12">
////                        <div class="card-body">
////                            <form class="form-attendance-search">
////                                <div class="row">
////                                    <div class="form-group col-md-3">
////                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Year")}*" id="Year"  name="Year"></select>
////                                    </div>
////                                    <div class="form-group col-md-3">
////                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Month")}*" id="Month" name="Month"></select>
////                                    </div>
////                                    <div class="form-group col-md-3">
////                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}*" id="OfficeId" name="OfficeId"></select>
////                                    </div>
////                                    <div class="form-group col-md-3">
////                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Employee")}*" id="EmployeeId" name="EmployeeId">
////                                            <option value="">${localizer("-- Select office first --")}</option>
////                                        </select>
////                                    </div>
////                                </div>
////                                <div class="row">
////                                    <div class="form-group col-md-6" style="margin-top:22px">
////                                        <button type="submit" id="submit" class="btn-sm btn btn-primary"><i class="fa fa-search"></i></button>
////                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Monthly Attendance Report")}" class="btn-sm btn btn-default" id="btnExcel"><i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
////                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Monthly Attendance Report")}" class="btn-sm btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
////                                    </div>
////                                </div>
////                            </form>
////                            <div class="formappend">
////                            </div>
////                        </div>
////                    </div>
////                </div>`;
////        common.setWorkspace(html);
////        let bodyHtml =
////            `<div class="row">
////                <div class="col-lg-12">
////                    <div class="wrapper wrapper-content animated fadeInDown no-margins no-padding padding-top-md">
////                        <div id="divprint" class="ibox-content p-xl no-padding">
////                            <div id="printpage" class="dataTable form-inline no-margins table-responsive">
////                                <div class="table-responsive">
////                                    <table class="table table-bordered table-condensed" style="border: 1px solid #CCC;border-collapse: collapse;">
////                                        <thead>
////                                            <tr>
////                                                <td colspan="9" style="text-align:center">
////                                                    <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;"/>
////                                                    <h4 id="reportTitle"></h4>
////                                                    <h4 id="reportSub1"></h4>
////                                                    <h5 id="reportSub2"></h5>
////                                                    <h5 id="reportSub3"></h5>
////                                                    <h5 id="reportAdd"></h5>
////                                                    <h5>${localizer("Monthly Attendance Report")}</h5>
////                                                    <h5>${localizer("Employee Attendance")} - <span id="fromdate"></span> ${localizer("Date From")} <span id="todate"></span>${localizer("Date To")}</h5>
////                                                </td>
////                                            </tr>

////                                            <tr>
////                                                <td colspan="3">${localizer("Employee")} : <span id="employee"></span></td>
////                                                <td colspan="3">${localizer("Level")} : <span id="level"></span></td>
////                                                <td colspan="3">${localizer("Designation")} : <span id="designation"></span></td>
////                                            </tr>
////                                    </table>

////                                    <div class="row" Id="attendanceDetail"></div>

////                                    <br />
////                                    <div class="row">
////                                        <div class="col-md-8" Id="leaveDetail"></div>
////                                        <div class="col-md-4" Id="visitDetail"></div>
////                                    </div>

////                                    <br />
////                                    <div class="row" Id="attendanceSummary"></div>

////                                    <br /><br />
////                                    <table id="dtDailyAttendance" class="table" >
////                                        <thead>
////                                            <tr>
////                                                <th colspan="3">${localizer("Signature")} </th>
////                                                <th colspan="3">${localizer("Signature")} </th>
////                                                <th colspan="3">${localizer("Signature")} </th>
////                                            </tr>
////                                        </thead>
////                                        <tbody>
////                                            <tr>
////                                                <td colspan="3">${localizer("Computer Printer Name :")}</td>
////                                                <td colspan="3">${localizer("Recommender Name :")}</td>
////                                                <td colspan="3">${localizer("Authenticator Name :")}</td>
////                                            </tr>
////                                            <tr>
////                                                <td colspan="3">${localizer("Designation")} : </td>
////                                                <td colspan="3">${localizer("Designation")} :</td>
////                                                <td colspan="3">${localizer("Designation")} :</td>
////                                            </tr>
////                                            <tr>
////                                                <td colspan="3">${localizer("Date")} : </td>
////                                                <td colspan="3">${localizer("Date")} : </td>
////                                                <td colspan="3">${localizer("Date")} : </td>
////                                            </tr>
////                                        </tbody>
////                                    </table>
////                                </div>
////                            </div>
////                        </div>
////                    </div>
////                </div>
////            </div>`;
////        $('.formappend').append(bodyHtml);

////        let attendanceDetail =
////            `<div class="col-md-12">
////                <div class="row">
////                    <div class="col-md-12">
////                        <h4>${localizer("Attendance Summary")}</h4>
////                    </div>
////                </div>
////                <div class="table-responsive">
////                    <table class="table table-sm table-hover table-striped table-bordered">
////                        <thead class="text-black theadlist" data-list="AttendanceDetail_Header_List">
////                            <tr>
////                                <th>${localizer("Total")}</th>
////                                <th>${localizer("Present")}</th>
////                                <th>${localizer("Absent")}</th>
////                                <th>${localizer("Leave")}</th>
////                                <th>${localizer("Visit")}</th>
////                                <th id="fSec" style="display:none;">${localizer("Field")}</th>
////                                <th>${localizer("Holiday")}</th>
////                                <th>${localizer("WeekEnd")}</th>
////                            </tr>
////                        </thead>
////                        <tbody data-list="AttendanceDetail_List">
////                            <tr>
////                                <td colspan="8" center>${localizer("Record Not Found")}</td>
////                            </tr>
////                        </tbody>
////                    </table>
////                </div>
////            </div>`;
////        $('#attendanceDetail').append(attendanceDetail);

////        let leaveDetail =
////            `<div class="row">
////                <div class="col-md-12">
////                    <div class="row">
////                        <div class="col-md-12">
////                            <h4>${localizer("Leave")}</h4>
////                        </div>
////                    </div>
////                    <div class="table-responsive">
////                        <table class="table table-sm table-hover table-striped table-bordered">
////                            <thead class="text-black theadlist" data-list="LeaveType_Header">
////                                <tr>
////                                    <th>${localizer("Leave Type")}</th>
////                                    <th>${localizer("Opening Leave")}</th>
////                                    <th>${localizer("Current Year Leave")}</th>
////                                    <th>${localizer("Total Leave")}</th>
////                                    <th>${localizer("Total Leave Taken")}</th>
////                                    <th>${localizer("Remaining Leave")}</th>
////                                </tr>
////                            </thead>
////                            <tbody data-list="LeaveType_List">
////                                <tr>
////                                    <td colspan="6" center>${localizer("Record Not Found")}</td>
////                                </tr>
////                            </tbody>
////                        </table>
////                    </div>
////                </div>
////            </div>`;
////        $('#leaveDetail').append(leaveDetail);

////        let visitDetail =
////            `<div class="row">
////                            <div class="col-md-12">
////                                <div class="row">
////                                    <div class="col-md-12">
////                                        <h4>${localizer("Visit")}</h4>
////                                    </div>
////                                </div>
////                                <div class="table-responsive">
////                                    <table class="table table-sm table-hover table-striped table-bordered">
////                                        <thead class="text-black theadlist" data-list="VisitType_Header">
////                                            <tr>
////                                                <th>${localizer("Visit Type")}</th>
////                                                <th>${localizer("Total")}</th>
////                                            </tr>
////                                        </thead>
////                                        <tbody data-list="VisitType_List">
////                                            <tr>
////                                                <td colspan="2" center>${localizer("Record Not Found")}</td>
////                                            </tr>
////                                        </tbody>
////                                    </table>
////                                </div>
////                            </div>
////                        </div>`;
////        $('#visitDetail').append(visitDetail);

////        let attendanceSummary =
////            `<div class="col-md-12">
////                <div class="row">
////                    <div class="col-md-12">
////                        <h4>${localizer("Attendance List")}</h4>
////                    </div>
////                </div>
////                <div class="table-responsive">
////                    <table class="table table-sm table-hover table-striped table-bordered" id="AttendanceTable">
////                        <thead class="text-black theadlist" data-list="Attendance_Header_List" >
////                            <tr data-list="attHeaderRow">
////                                <th>${localizer("Miti")}</th>
////                                <th>${localizer("Day")}</th>
////                                <th Center>${localizer("Shifts")}</th>
////                                <th >${localizer("Total Hour Worked")}</th>
////                                <th>${localizer("Remarks")}</th>
////                            </tr>
////                        </thead>
////                        <tbody data-list="Attendance_List" class="MonthlyAttendanceList">
////                            <tr>
////                                <td colspan="9" center>${localizer("Record Not Found")}</td>
////                            </tr>
////                        </tbody>
////                    </table>
////                </div>
////            </div>`;
////        $('#attendanceSummary').append(attendanceSummary);

////        common.validateForm('.form-attendance-search');

////        $(".chosen-select").chosen({ width: "100%" });
////        let nMonth = dateMiti.getMonth();

////        fiscalyear.get(function (response) {
////            let options = `<option value ="">${localizer("-- Select --")}</option>`;
////            (response || []).forEach(x => {
////                options += `<option value="${x.Id}" ${x.IsActive ? 'selected' : response.length === 1 ? 'selected' : ''} data-start='${x.Start}'>${x.Name}</option>`;
////            });
////            $("#Year").html(options).trigger("change");
////            $('#Year').trigger('chosen:updated');

////        });
////        $('#Year').on('change', function () {
////            let val = $(this).val();
////            if (val) {
////                let startDate = $('#Year option:selected').attr("data-start");
////                let month = startDate.split('-')[1];
////                common.getMonthList('#Month', nMonth, '-- Select --', month);
////                $('#Month').trigger('chosen:updated');
////            }
////        });

////        $('#Year, #Month, #OfficeId').on('change', function () {
////            let nYearValue = $('#Year').val();
////            let nMonthValue = $('#Month').val();
////            let officeId = $('#OfficeId').val();

////            if (!(nYearValue) || !(nMonthValue) || !(officeId)) {
////                $('#EmployeeId').empty();
////                $('#EmployeeId').append($('<option>', { value: '', text: localizer('-- Select office first --') }, '</option>'))
////                $('#EmployeeId').trigger('chosen:updated');
////                return false;
////            }

////            $.ajax({
////                url: rootPath + "hrm/employee/loadDutyRosterEmployeeDropdown",
////                data: { nYearValue: nYearValue, nMonthValue: nMonthValue, officeId: officeId },
////                success: function (response) {
////                    common.parseResponse(response, function (response) {
////                        $('#EmployeeId').loadList({
////                            source: response,
////                            employeeDD: true,
////                            optionalLabel: response.length === 0 ? localizer('-- No employee found --') : response.length === 1 ? false : localizer('-- Select --')
////                        })
////                        if (response.length === 1) {
////                            $('#EmployeeId option:eq(1)').attr('selected', 'selected');
////                            $('#EmployeeId').trigger('chosen:updated');
////                        }
////                    });
////                }
////            })
////        });

////        office.getDROffice(function (response) {
////            $("#OfficeId").loadList({
////                source: response,
////            });
////            if (response.length === 1) {
////                $("#OfficeId option:eq(1)").attr("selected", "selected");
////                $('#OfficeId').trigger('chosen:updated');
////                $('#OfficeId').trigger('change');
////            }
////        });


////        $('.form-attendance-search').getReportData({
////            beforeSend: function () {
////                var year = $("#Year").val();
////                var month = $("#Month").val();
////                var officeId = $("#OfficeId").val();
////                var employeeid = $("#EmployeeId").val();
////                if (year === "" || officeId === "" || month === "" || employeeid === "") {
////                    $.alert({
////                        type: 'red',
////                        icon: 'fas fa-exclamation',
////                        title: '',
////                        content: `<h4>${localizer("Please select year, month, office and employee!")}</h4>`
////                    });
////                    return false;
////                }
////                showLoader();
////                return true;
////            },
////            url: rootPath + 'hrm/report/getdutyrosteremployeeattendancereport',
////            onSuccess: function (response) {
////                common.parseResponse(response, function (response) {
////                    let fvApp = response[0].Permission[0].FVApp;
////                    if (fvApp) {
////                        $("#fSec").show();
////                    }
////                    let data = response[0].employeeAttendanceReport[0];
////                    //Header
////                  $("#logo").attr('src', getFinalfilePath(data.BasicDetail[0].Logo));
////                    $("#reportTitle").text(data.BasicDetail[0].ReportTitle);
////                    $("#reportSub1").text(data.BasicDetail[0].ReportSub1);
////                    $("#reportSub2").text(data.BasicDetail[0].ReportSub2);
////                    $("#reportSub3").text(data.BasicDetail[0].ReportSub3);
////                    $("#reportAdd").text(data.BasicDetail[0].ReportAdd);
////                    $("#fromdate").text(dateMiti.getMiti(data.BasicDetail[0].FromDate));
////                    $("#todate").text(dateMiti.getMiti(data.BasicDetail[0].ToDate));
////                    $("#employee").text(data.BasicDetail[0].EmployeeName + ' [' + data.BasicDetail[0].EmployeeNo + ']');
////                    $("#level").text(data.BasicDetail[0].LevelName);
////                    $("#designation").text(data.BasicDetail[0].DesignationName);

////                    let attendanceHtml =
////                        `<tr>
////                            <td>${data.AttendanceDetail[0].Day}</td>
////                            <td>${data.AttendanceDetail[0].Present}</td>
////                            <td>${data.AttendanceDetail[0].Absent}</td>
////                            <td>${data.AttendanceDetail[0].Leave}</td>
////                            <td>${data.AttendanceDetail[0].Visit}</td>`;
////                    if (fvApp) {
////                        attendanceHtml += `<td>${data.AttendanceDetail[0].Field}</td>`;
////                    }
////                    attendanceHtml += `
////                            <td>${data.AttendanceDetail[0].Holiday}</td>
////                            <td>${data.AttendanceDetail[0].WeekOff}</td>
////                        </tr>`;
////                    $('[data-list= "AttendanceDetail_List"]').html(attendanceHtml);

////                    let leaveHtml = ``;
////                    let leaveData = Enumerable.from(data.LeaveDetail).toArray();
////                    if (leaveData === null) {
////                        leaveHtml +=
////                            `<tr>
////                                <td colspan="6" center>${localizer('Record Not Found')}</td>
////                            <tr>`;
////                    }
////                    else {
////                        let leaveDataCount = leaveData.length;
////                        for (let ld = 0; ld < leaveDataCount; ld++) {
////                            let Remaining = leaveData[ld].Total - leaveData[ld].LeaveTaken
////                            leaveHtml +=
////                                `<tr>
////                                    <td>${leaveData[ld].Leavetype}</td>
////                                    <td>${leaveData[ld].Opening}</td>
////                                    <td>${leaveData[ld].Current}</td>
////                                    <td>${leaveData[ld].Total}</td>
////                                    <td>${leaveData[ld].LeaveTaken}</td>
////                                    <td>${Remaining}</td>
////                                </tr>`;
////                        }
////                    }
////                    $('[data-list="LeaveType_List"]').html(leaveHtml);

////                    let visitHtml = ``;
////                    let visitData = Enumerable.from(data.VisitDetail).toArray();
////                    if (visitData === null) {
////                        visitHtml +=
////                            `<tr>
////                                <td colspan="2" center>${localizer('Record Not Found')}</td>
////                            <tr>`;
////                    }
////                    else {
////                        let visitDataCount = visitData.length;
////                        for (let vd = 0; vd < visitDataCount; vd++) {
////                            visitHtml +=
////                                `<tr>
////                                    <td>${visitData[vd].VisitType}</td>
////                                    <td>${visitData[vd].VisitTaken}</td>
////                                <tr>`;
////                        }
////                    }
////                    $('[data-list="VisitType_List"]').html(visitHtml);

////                    let attSummaryHtml = ``;
////                    let attSummaryData = Enumerable.from(data.AttendanceSummary).toArray();
////                    if (attSummaryData === null) {
////                        attSummaryHtml +=
////                            `<tr>
////                                <td colspan="9" center>${localizer('Record Not Found')}</td>
////                            </tr>`;
////                    }
////                    else {
////                        var attHeaderRowCount = data.ShiftListDetail.length;
////                        let attheaderhtml =
////                            ` 
////                                <th>${localizer("Miti")}</th>
////                                <th>${localizer("Day")}</th>
////                            `;
////                        for (let hrc = 0; hrc < attHeaderRowCount; hrc++) {
////                            attheaderhtml +=
////                                `
////                                    <th Center>${localizer(data.ShiftListDetail[hrc].Name)} <br/>
////                                    `+ dateMiti.getTime(data.ShiftListDetail[hrc].Start) + '-' + dateMiti.getTime(data.ShiftListDetail[hrc].End) + `</th>
////                                `;
////                        }
////                        attheaderhtml +=
////                            //<th rowspan="2" >${localizer("Total Hour Worked")}</th>
////                            `
////                                <th rowspan="2">${localizer("Remarks")}</th>
////                            `;
////                        $('[data-list="attHeaderRow"]').html(attheaderhtml);
////                        //console.log(attSummaryData);
////                        console.log(data.EmployeeShiftDetail);
////                        //console.log(data.EmployeeDayOffDetail);
////                        //console.log(data.ShiftListDetail);
////                        //console.log(attSummaryData[0].Date);

////                        let attSummDataCount = attSummaryData.length;
////                        let printedDateData = [];

////                        for (let asd = 0; asd < attSummDataCount; asd++) {
////                            let runningDate = attSummaryData[asd].Date.split('T')[0];
////                            if (printedDateData.filter(x => x == runningDate).length > 0)
////                                continue;

////                            printedDateData.push(runningDate);

////                            let statusData = (attSummaryData[asd].Status).split('_');
////                            let status = statusData[0];
////                            let text = statusData[1];
////                            var color;
////                            switch (status) {
////                                case '0':
////                                case '4':
////                                case '5':
////                                case '6':
////                                    color = '#7F8C8D';
////                                    break;
////                                case '1':
////                                case '2':
////                                case '3':
////                                    color = '#45B39D';
////                                    break;
////                                case '8':
////                                    color = '#23C6C8';
////                                    break;
////                                case '9':
////                                    color = '#F8AC59';
////                                    break;
////                                case '10':
////                                    color = '#52BE80';
////                                    break;
////                                case '11':
////                                    color = '#0E9AEF';
////                                    break;
////                                case '13':
////                                    color = '#CFCB06';
////                                    break;
////                                default:
////                                    color = '';
////                                    break;
////                            }

////                            let workHR = calculateWorkTime(attSummaryData[asd].WorkedHour)
////                            let weekName = common.getWeek(attSummaryData[asd].WeekDay);
////                            attSummaryHtml +=
////                                //<tr style="background-color:${color}">
////                                `<tr style="background-color:${color}">
////                                    <td>${dateMiti.getMiti(attSummaryData[asd].Date)}</td>
////                                    <td>${weekName}</td>`;


////                            //console.log(data.ShiftListDetail);
////                            data.ShiftListDetail.forEach(function (x) {
////                                let mEnd = moment(runningDate + 'T' + x.End);
////                                //console.log(mEnd);
////                                let attShiftFilterData = Enumerable.from(attSummaryData).where(x1 => moment(x1.Date.split('T')[0] + ' ' + x1.CheckIn) <= mEnd);
////                                //console.log(attShiftFilterData.toArray());

////                                let checkShiftDutyRoster = Enumerable.from(data.EmployeeShiftDetail).where(x1 => x1.PunchingDate == runningDate && x1.ShiftId == x.Id).any();

////                                if (checkShiftDutyRoster) {
////                                    if (attShiftFilterData.any()) {
////                                        let first = attShiftFilterData.firstOrDefault();
////                                        let last = attShiftFilterData.reverse().firstOrDefault();
////                                        //console.log(first);
////                                        let checkIn = moment(first.Date.split('T')[0] + ' ' + first.CheckIn);
////                                        let checkOut = moment(last.Date.split('T')[0] + ' ' + last.CheckIn);
////                                        let duration = moment.duration(checkOut.diff(checkIn));
////                                        if (duration.asMinutes() <= 30) {
////                                            checkOut = mEnd;
////                                        }

////                                        attSummaryHtml += `<td>${checkIn.format('hh:mm A')} - ${checkOut.format('hh:mm A')}</td>`
////                                    }
////                                    else {
////                                        attSummaryHtml += `<td>Abs</td>` //absent
////                                    }

////                                }
////                                else {
////                                    attSummaryHtml += `<td></td>`
////                                }
////                            });

////                            attSummaryHtml +=
////                                //<td>${workHR}</td>
////                                //<td>${text}</td>
////                                `  
////                                   <td></td>
////                                </tr>`;
////                        }
////                    }
////                    $('[data-list="Attendance_List"]').html(attSummaryHtml);
////                });
////                hideLoader();

////            }

////        });
////    }

////}


////$(document).ready(function () {
////    employeeDutyRosterReport.init();
////});