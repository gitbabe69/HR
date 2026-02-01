var employeeDWHMonthly = {
    init: function () {
        $(document).on('click', '[data-nav="employee-dailyworkinghour-attendance"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="employee-dailyworkinghour-attendance"]');
            common.setTitle(localizer("Daily Working Hour Report"));
            employeeDWHMonthly.layout();
            $('#btnExcel').exportDataToExcel();
            $('#btnPrint').bindPrintElementEvent();
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                            <form class="form-dailyworkinghour-search">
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
                                        <button type="submit" id="submit" class="btn-sm btn btn-primary btn-ticket-report"><i class="fa fa-search"></i></button>`;
        if (permission.hasPermission('Administrator') || permission.hasPermission('OfficeAdministrator') || permission.hasPermission('DepartmentAdministrator')) {
            html += `
                                        <button type="button" class="btn-sm collapsed btn btn-default " data-toggle="collapse" data-target="#data-collapse" aria-expanded="false"><i class="fa fa-filter"></i> ${localizer("Additional search option")}</button>`;
        }
        html += `                                     
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Daily Working Hour Report")}" class="btn-sm btn btn-default" id="btnExcel"><i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Daily Working Hour Report")}" class="btn-sm btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
                                    </div>
                                </div> 
                            </form>
                            <div class="formappend">
                            </div>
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
                                    <table class="table table-bordered table-condensed" style="border:0">
                                        <thead>
                                            <tr class="no-borders bg-white">
                                                <td colspan="9" class="no-borders bg-white" style="text-align:center">
                                                    <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;"/>
                                                    <h4 id="reportTitle"></h4>
                                                    <h4 id="reportSub1"></h4>
                                                    <h5 id="reportSub2"></h5>
                                                    <h5 id="reportSub3"></h5>
                                                    <h5 id="reportAdd"></h5>
                                                    <h5>${localizer("Daily Working Hour Report")}</h5>
                                                    <h5>${localizer("Employee Name")}:  <span id="employee"></span></h5>
                                                    <h5> <span id="fromdate"></span> ${localizer("Date From")} <span id="todate"></span>${localizer("Date To")}</h5>
                                                </td>
                                            </tr>
                                    </table>
                                            
                                    <br />
                                    <div class="row" Id="attendanceSummary"></div>
                                    <br /><br />
                                    <table id="" class="table">
                                        <thead>
                                            <tr>
                                                <th>${localizer("Signature")} </th>
                                                <th>${localizer("Signature")} </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td>${localizer("Prepared/Printed by :")} ${rptfootNames.printName}</td>
                                                <td>${localizer("Authenticator Name :")} <span id="rptApprover">${rptfootNames.authenticatorName}</span></td>
                                            </tr>
                                            <tr>
                                                <td>${localizer("Designation")} : ${rptfootNames.printDesignation}</td>
                                                <td>${localizer("Designation")} : <span id="rptApproverPost">${rptfootNames.authenticatorDesignation}</span></td>
                                            </tr>
                                            <tr>
                                                <td>${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                <td>${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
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
                                <div class="table-responsive">
                                    <table class="table table-bordered table-condensed" style="border:0">
                                        <thead>
                                            <tr class="no-borders bg-white">
                                                <td colspan="9" class="no-borders bg-white" style="text-align:center">
                                                    <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;"/>
                                                    <h4 id="reportTitle"></h4>
                                                    <h4 id="reportSub1"></h4>
                                                    <h5 id="reportSub2"></h5>
                                                    <h5 id="reportSub3"></h5>
                                                    <h5 id="reportAdd"></h5>
                                                    <h5>${localizer("Daily Working Hour Report")}</h5>
                                                    <h5>${localizer("Employee Name")}:  <span id="employee"></span></h5>
                                                    <h5> <span id="fromdate"></span> ${localizer("Date From")} <span id="todate"></span>${localizer("Date To")}</h5>
                                                </td>
                                            </tr>
                                    </table>
                                            
                                    <br />
                                    <div class="row" Id="attendanceSummary"></div>
                                    <br /><br />
                                    <table id="" class="table">
                                        <thead>
                                            <tr>
                                                <th>${localizer("Signature")} </th>
                                                <th>${localizer("Signature")} </th>
                                                <th>${localizer("Signature")} </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td>${localizer("Computer Printer Name :")} ${rptfootNames.printName}</td>
                                                <td>${localizer("Recommender Name :")} <span id="rptRecommender">${rptfootNames.recommenderName}</span></td>
                                                <td>${localizer("Authenticator Name :")} <span id="rptApprover">${rptfootNames.authenticatorName}</span></td>
                                            </tr>
                                            <tr>
                                                <td>${localizer("Designation")} : ${rptfootNames.printDesignation}</td>
                                                <td>${localizer("Designation")} : <span id="rptRecommenderPost">${rptfootNames.recommenderDesignation}</span></td>
                                                <td>${localizer("Designation")} : <span id="rptApproverPost">${rptfootNames.authenticatorDesignation}</span></td>
                                            </tr>
                                            <tr>
                                                <td>${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                <td>${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                <td>${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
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
                                                <th rowspan="2">${localizer("Date")}</th>
                                                <th rowspan="2">${localizer("Day")}</th>
                                                <th rowspan="2" Center>${localizer("Shift")}</th>
                                                <th rowspan="2" Center>${localizer("Shift Time")}</th>
                                                <th colspan="2" Center>${localizer("Time")}</th>
                                                <th colspan="2" Center>${localizer("Remarks")}</th>
                                                <th rowspan="2">${localizer("Total Hour Worked")}</th>
                                                <th rowspan="2">${localizer("Total OverTime")}</th>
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
                                                <td colspan="10" center>${localizer("Record Not Found")}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>`;
        $('#attendanceSummary').append(attendanceSummary);

        common.validateForm('.form-dailyworkinghour-search');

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
            let val = $(this).val();
            if (val) {
                let startDate = $('#Year option:selected').attr("data-start");
                let month = startDate.split('-')[1];
                common.getMonthList('#Month', nMonth, '-- Select --', month);
                $('#Month').trigger('chosen:updated');
            }
        });

        $('#Year, #Month, #OfficeId, #DepartmentId, #ServiceTypeId, #LevelId, #DesignationId').on('change', function () {
            let nYearValue = $('#Year').val();
            let nMonthValue = $('#Month').val();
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

            //if (changedId === 'Year' || changedId === 'Month') {
            //    office.get(function (response) {
            //        $("#OfficeId").loadList({
            //            source: response.OfficeDetail,
            //        });
            //        if (response.OfficeDetail !== null && response.OfficeDetail.length === 1) {
            //            $("#OfficeId option:eq(1)").attr("selected", "selected");
            //            $('#OfficeId').trigger('chosen:updated');
            //            $('#OfficeId').trigger('change');
            //        }
            //    }, null, null, nYearValue, nMonthValue);
            //}

            if (!(nYearValue) || !(nMonthValue) || !(officeId)) {
                $('#EmployeeId').empty();
                $('#EmployeeId').append($('<option>', { value: '', text: localizer('-- Select office first --') }, '</option>'))
                $('#EmployeeId').trigger('chosen:updated');
                return false;
            }

            $.ajax({
                url: rootPath + "hrm/employee/LoadAllEmployeeDropdown",
                data: { nYearValue: nYearValue, nMonthValue: nMonthValue, officeId: officeId, departmentId: departmentId, serviceTypeId: serviceTypeId, levelId: levelId, designationId: designationId },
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

        office.get(function (response) {
            $("#OfficeId").loadList({
                source: response.OfficeDetail,
            });
            if (response.OfficeDetail.length === 1) {
                $("#OfficeId option:eq(1)").attr("selected", "selected");
                $('#OfficeId').trigger('chosen:updated');
                $('#OfficeId').trigger('change');
            }
        });

        commonCall.setupOfficeDepartmentFilter('#OfficeId', '#DepartmentId');

        $('.form-dailyworkinghour-search').getReportData({
            url: rootPath + 'hrm/report/getdailyworkinghourmonthlyreport',
            method: 'post',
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
                        content: `<h4>${localizer("Please select Year, Month, Office and Employee !")}</h4>`
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                   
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
                    $("#rptRecommender").text(data.BasicDetail[0].RptRecommender);
                    $("#rptRecommenderPost").text(data.BasicDetail[0].RptRecommenderPost);
                    $("#rptApprover").text(data.BasicDetail[0].RptApprover);
                    $("#rptApproverPost").text(data.BasicDetail[0].RptApproverPost);

                    let attSummaryHtml = ``;
                    let attSummaryData = Enumerable.from(data.AttendanceSummary).toArray();

                    let totalWork = 0;
                    let totalOvertime = 0;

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

                            let weekName = common.getWeek(attSummaryData[asd].WeekDay);

                            let statusData = (attSummaryData[asd].Status).split('_');
                            let status = statusData[0];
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
                                    color = '#0e9aef';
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

                            }
                            if (attSummaryData[asd].CheckOutRemarks !== null) {
                                let CheckOutRemarksData = (attSummaryData[asd].CheckOutRemarks).split('_');
                                txtCheckOutRemarks = CheckOutRemarksData[0];
                            }

                            let workHR = calculateWorkTime(attSummaryData[asd].WorkedHour)
                            let OvertimeHR = calculateWorkTime(attSummaryData[asd].OvertimeHour)   

                            totalWork+= Number(attSummaryData[asd].WorkedHour) || 0;
                            totalOvertime += Number(attSummaryData[asd].OvertimeHour) || 0;
                            

                            attSummaryHtml +=
                                `<tr style="background-color:${color}">
                                    <td>${dateMiti.getMiti(attSummaryData[asd].Date)}</td>
                                    <td>${weekName}</td>
                                    <td>${attSummaryData[asd].ShiftName}</td>
                                    <td>${attSummaryData[asd].ShiftTime}</td>
                                    <td>${attSummaryData[asd].CheckIn == null ? '' : attSummaryData[asd].CheckIn}</td>
                                    <td>${attSummaryData[asd].CheckOut == null ? '' : attSummaryData[asd].CheckOut}</td>
                                    <td>${status !== '10' ? txtCheckInRemarks : ''}<br/>
                                        <span>${attSummaryData[asd].OutRemarks}  </span>
                                    </td>
                                    <td>${status !== '10' ? txtCheckOutRemarks : ''}<br/>
                                        <span>${attSummaryData[asd].OutRemarks}  </span>
                                    </td>
                                    <td>${workHR}</td>
                                    <td>${OvertimeHR}</td>
                                </tr>`;
                        }

                        let totalWorkedHour = calculateWorkTime(totalWork);
                        let totalOvertimeHour = calculateWorkTime(totalOvertime);

                        attSummaryHtml += ` <tr style="font-weight:bold;background:#f2f2f2">
                                                <td colspan="8" style="text-align:right">${localizer("Total")}</td>
                                                <td>${totalWorkedHour}</td>
                                                <td>${totalOvertimeHour}</td>
                                            </tr>`;
                    }
                    $('[data-list="Attendance_List"]').html(attSummaryHtml);

                });
                hideLoader();
            }
        });
    }
}
$(document).ready(function () {
    employeeDWHMonthly.init();
});