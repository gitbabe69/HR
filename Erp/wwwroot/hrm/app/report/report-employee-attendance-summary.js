var attendanceSummary = {
    data: [],
    grid: [],
    fvApp: false,
    init: function () {
        $(document).on('click', '[data-nav="employee-attendance-summary-report"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="employee-attendance-summary-report"]');
            common.setTitle(localizer('Employee Attendance Summary Report'));
            attendanceSummary.layout();
            //$('#btnExcel').exportDataToExcel();
            $('#btnPrint').bindPrintElementEvent();

            $('#btnExcel').off('click').on('click', function (e) {
                e.preventDefault();
                attendanceSummary.exportAttendanceSumToExcel();
            });

        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                            <form class="form-employee-attendance-summary-search">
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
                                    <div class="form-group col-md-3">
                                        <label> <input type="checkbox" id="NightShiftOnly" /> ${localizer("Night Shift Only")} </label>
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
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Employee")}" id="EmployeeId" name="EmployeeId">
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
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Employee Attendance Summary Report")}" class="btn-sm btn btn-default" id="btnExcel"><i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Employee Attendance Summary Report")}" class="btn-sm btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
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
                                    <table class="table table-bordered table-condensed" style="border: 1px solid #CCC;border-collapse: collapse;">
                                        <thead>
                                            <tr>
                                                <td colspan="9" style="text-align:center">
                                                    <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;"/>
                                                    <h4 id="reportTitle"></h4>
                                                    <h4 id="reportSub1"></h4>
                                                    <h5 id="reportSub2"></h5>
                                                    <h5 id="reportSub3"></h5>
                                                    <h5 id="reportAdd"></h5>
                                                    <h5>${localizer("Employee Attendance Summary")} - <span id="fromdate"></span> ${localizer("Date From")} <span id="todate"></span>${localizer("Date To")}</h5>
                                                </td>
                                            </tr>                                           
                                    </table>
                                    <br />
                                    <div class="row" Id="attendanceSummary"></div>      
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
            bodyHtml =
                `<div class="row">
                <div class="col-lg-12">
                    <div class="wrapper wrapper-content animated fadeInDown no-margins no-padding padding-top-md">
                        <div id="divprint" class="ibox-content p-xl no-padding">
                            <div id="printpage" class="dataTable form-inline no-margins table-responsive">
                                <div class="table-responsive">
                                    <table class="table table-bordered table-condensed" style="border: 1px solid #CCC;border-collapse: collapse;">
                                        <thead>
                                            <tr>
                                                <td colspan="9" style="text-align:center">
                                                    <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;"/>
                                                    <h4 id="reportTitle"></h4>
                                                    <h4 id="reportSub1"></h4>
                                                    <h5 id="reportSub2"></h5>
                                                    <h5 id="reportSub3"></h5>
                                                    <h5 id="reportAdd"></h5>
                                                    <h5>${localizer("Employee Attendance Summary")} - <span id="fromdate"></span> ${localizer("Date From")} <span id="todate"></span>${localizer("Date To")}</h5>
                                                </td>
                                            </tr>                                           
                                    </table>
                                    <br />
                                    <div class="row" Id="attendanceSummary"></div>      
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

        let attendanceSummaryHtml =
            `<div class="col-md-12">
                                <div class="row">
                                    <div class="col-md-12">
                                        <h4>${localizer("Attendance Summary List")}</h4>
                                    </div>
                                </div>
                                <div class="table-responsive">
                                    <table class="table table-sm table-hover table-striped table-bordered" id="AttendanceTable">
                                        <thead class="text-black theadlist" data-list="Attendance_Header_List" >
                                            <tr>
                                                <th>${localizer("S.N.")}</th>
                                                <th>${localizer("Office")}</th>
                                                <th>${localizer("Name")}</th>
                                                 <th>${localizer("Service Type")}</th>
                                                <th>${localizer("Designation") + '/' + localizer("Level")}</th>
                                                <th>${localizer("Total Days")}</th>
                                                <th class="col-present">${localizer("Present")}</th>
                                                <th class="col-absent">${localizer("Absent")}</th>
                                                <th class="col-leave">${localizer("Leave")}</th>
                                                <th class="col-visit">${localizer("Visit")}</th>
                                                <th class="col-field" id="fSec" style="display:none;">${localizer("Field")}</th>
                                                <th class="col-holiday">${localizer("Holiday")}</th>
                                                <th class="col-weekend">${localizer("WeekEnd")}</th>
                                                <th class="col-nightshift">${localizer("Night Shift")}</th>
                                            </tr>                                           
                                        </thead>
                                        <tbody data-list="attendanceSummary_List" class="MonthlyAttendanceList">
                                            <tr>
                                                <td colspan="13" center>${localizer("Record Not Found")}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>`;
        $('#attendanceSummary').append(attendanceSummaryHtml);

        common.validateForm('.form-employee-attendance-summary-search');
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
                url: rootPath + "hrm/employee/LoadEmployeeDropdown",
                data: { nYearValue: nYearValue, nMonthValue: nMonthValue, officeId: officeId, departmentId: departmentId, serviceTypeId: serviceTypeId, levelId: levelId, designationId: designationId, showAllEmployee: true },
                success: function (response) {
                    common.parseResponse(response, function (response) {
                        $('#EmployeeId').loadList({
                            source: response,
                            employeeDD: true,
                            optionalLabel: response.length === 0 ? localizer('-- No employee found --') : response.length === 1 ? false : localizer('-- All --')
                        })
                        if (response.length === 1) {
                            $('#EmployeeId option:eq(1)').attr('selected', 'selected');
                            $('#EmployeeId').trigger('chosen:updated');
                        }
                    });
                }
            })
        });

        commonCall.setupOfficeDepartmentFilter('#OfficeId', '#DepartmentId');
        
        office.get(function (response) {
            $("#OfficeId").loadList({
                source: response.OfficeDetail,
                optionalLabel: localizer('-- All --')
            });
            if (response.OfficeDetail.length === 1) {
                $("#OfficeId option:eq(1)").attr("selected", "selected");
                $('#OfficeId').trigger('chosen:updated');
                $('#OfficeId').trigger('change');
            }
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

        $('.form-employee-attendance-summary-search').getReportData({
            beforeSend: function () {
                var year = $("#Year").val();
                var month = $("#Month").val();
                var officeId = $("#OfficeId").val();
                // var employeeid = $("#EmployeeId").val();
                if (year === "" || month === "") {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: `<h4>${localizer("Please select year and month !")}</h4>`
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            url: rootPath + 'hrm/report/getemployeeattendancesummaryreport',
            method: 'post',
            onSuccess: function (response) {
                //let res = JSON.parse(response.Response);
                //console.log(res);
                common.parseResponse(response, function (response) {
                    let data = response[0].employeeAttendanceSummaryReport[0];
                    let fvApp = response[0].Permission[0].FVApp;
                    attendanceSummary.FVApp = fvApp;
                    if (fvApp) {
                        $("#fSec").show();
                    }
                    //Header
                    $("#logo").attr('src', getFinalfilePath(data.BasicDetail[0].Logo));
                    $("#reportTitle").text(data.BasicDetail[0].ReportTitle);
                    $("#reportSub1").text(data.BasicDetail[0].ReportSub1);
                    $("#reportSub2").text(data.BasicDetail[0].ReportSub2);
                    $("#reportSub3").text(data.BasicDetail[0].ReportSub3);
                    $("#reportAdd").text(data.BasicDetail[0].ReportAdd);
                    $("#rptRecommender").text(data.BasicDetail[0].RptRecommender);
                    $("#rptRecommenderPost").text(data.BasicDetail[0].RptRecommenderPost);
                    $("#rptApprover").text(data.BasicDetail[0].RptApprover);
                    $("#rptApproverPost").text(data.BasicDetail[0].RptApproverPost);
                    $("#fromdate").text(dateMiti.getMiti(data.BasicDetail[0].FromDate));
                    $("#todate").text(dateMiti.getMiti(data.BasicDetail[0].ToDate));
                    let attSummaryHtml = ``;
                    let attSummaryData = Enumerable.from(data.AttendanceSumary).toArray();

                    //let hasNightShift = attSummaryData.some(x => x.TotalNightShift !== undefined && x.TotalNightShift !== null);
                   


                    let attSummDataCount = attSummaryData.length;
                    for (let asd = 0; asd < attSummDataCount; asd++) {
                        //let AbsentDays = (attSummaryData[asd].TotalDays - (attSummaryData[asd].TotalPresentCount + attSummaryData[asd].TotalLeaveCount + attSummaryData[asd].TotalVisitCount + attSummaryData[asd].TotalFieldCount + attSummaryData[asd].TotalHolidaysCount + attSummaryData[asd].TotalWeekOffCount));
                        //let Absent = AbsentDays < 0 ? 0 : AbsentDays;
                        //<td>${Absent}</td>
                        attSummaryHtml +=
                            `<tr>
                                <td>${(asd + 1)}</td>
                                <td>${attSummaryData[asd].Office}</td>
                                <td>${attSummaryData[asd].EmployeeName + ' [' + attSummaryData[asd].EmployeeNo + '] '}</td>
                                <td>${attSummaryData[asd].ServiceTypeName}</td>
                                <td>${attSummaryData[asd].DesignationName + '/' + attSummaryData[asd].LevelName}</td>
                                <td>${attSummaryData[asd].TotalDays}</td >
                                <td class="col-present">${attSummaryData[asd].TotalPresentCount}</td>
                                <td class="col-absent">${attSummaryData[asd].TotalAbsent}</td>
                                <td class="col-leave">${attSummaryData[asd].TotalLeaveCount}</td>
                                <td class="col-visit">${attSummaryData[asd].TotalVisitCount}</td>`;
                        if (fvApp) {
                            attSummaryHtml += `<td class="col-field">${attSummaryData[asd].TotalFieldCount}</td>`;
                        }
                        attSummaryHtml += `
                                <td class="col-holiday">${attSummaryData[asd].TotalHolidaysCount}</td>
                                <td class="col-weekend">${attSummaryData[asd].TotalWeekOffCount}</td>
                                <td class="col-nightshift">${attSummaryData[asd].TotalNightShift ?? 0}</td>
                            </tr>`;
                    }
                    $('[data-list="attendanceSummary_List"]').html(attSummaryHtml);

                    //if (!hasNightShift) {
                    //    $("#AttendanceTable thead .col-nightshift").hide();
                    //    $("#AttendanceTable tbody .col-nightshift").hide();
                    //} else {
                    //    $("#AttendanceTable thead .col-nightshift").show();
                    //    $("#AttendanceTable tbody .col-nightshift").show();
                    //}
                    attendanceSummary.applyNightShiftView();


                });
                hideLoader();
            }
        });


    },

    toggleColsForNightShift: function ($context, hide = true, cols = [
        ".col-present",
        ".col-absent",
        ".col-leave",
        ".col-visit",
        ".col-field",
        ".col-holiday",
        ".col-weekend"
    ]) {
        cols.forEach(function (c) {
            hide ? $context.find(c).hide() : c == ".col-field" ? attendanceSummary.FVApp ? $context.find(c).show() : $context.find(c).hide() : $context.find(c).show();
        });
    },

    applyNightShiftView: function () {
        const isNightShiftOnly = $("#NightShiftOnly").is(":checked");
        const $table = $("#AttendanceTable");

        attendanceSummary.toggleColsForNightShift($table, isNightShiftOnly);

        $table.find("tbody tr").each(function () {
            const col = $(this).find(".col-nightshift");
            const nightShiftVal = col.length ? (parseInt(col.text()) || 0) : 0;

            if (isNightShiftOnly && nightShiftVal === 0) {
                $(this).hide();
            } else {
                $(this).show();
            }
        });
    },

    exportAttendanceSumToExcel () {
        let $divPrint = $('#divprint').clone();

        if ($("#NightShiftOnly").is(":checked")) {
            
            const hideCols = [
                ".col-present",
                ".col-absent",
                ".col-leave",
                ".col-visit",
                ".col-field",
                ".col-holiday",
                ".col-weekend"
            ];

            $divPrint.find('table').each(function () {

                hideCols.forEach(c => {
                    $(this).find('thead th').filter(c).remove();
                    $(this).find('tbody td' + c).filter(c).remove();
                });
            });

        }
        exportToExcel($divPrint, 'Attendance Summary', 'Employee_Attendance_Summary');
    }  
}



$(document).ready(function () {

    attendanceSummary.init();

    $(document).on("change", "#NightShiftOnly", function () {
        attendanceSummary.applyNightShiftView();
    });

});