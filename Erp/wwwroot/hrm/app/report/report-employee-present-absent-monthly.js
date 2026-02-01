var employee_presentAbsent_report = {
    init: function () {
        $(document).on('click', '[data-nav="employee-present-absent"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="employee-present-absent"]');
            common.setTitle(localizer("Present Absent Report"));
            employee_presentAbsent_report.layout();
            $('#btnExcel').exportDataToExcel();
            $('#btnPrint').bindPrintElementEvent(true);

        });
    },
    layout: function () {
        let html = `
                        <div class="row sub-module-container">
                            <div class="col-md-12">
                                <div class="card-body">
                                    <form class="form-employee-preabs-search">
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
                                            <label class="checkbox checkbox-success mt-4 mb-4">
                                                <input type="checkbox" id="IsAbsentOnly" value="true" />
                                                <span>${localizer("Show only Absent")}</span><span class="checkmark"></span>
                                            </label>
                                        </div>
                                        <div class="row">
                                            <div class="form-group col-md-3">
                                                <Select class="form-control form-control-sm chosen-select" data-label="${localizer("Year")}" id="Year"></Select>
                                            </div>
                                            <div class="form-group col-md-3">
                                                <select class="form-control form-control-sm chosen-select" data-label="${localizer("Month")}" id="Month"></select>
                                            </div>
                                            <div class="form-group col-md-3">
                                                <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}" id="OfficeId"></select>
                                            </div>    
                                           <div class="form-group col-md-3">
                                                <select class="form-control form-control-sm chosen-select" data-label="${localizer("Employee")}" id="EmployeeId">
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
                                                <button type="button" data-print-element="#divprint" data-report-title="${localizer("Present Absent Report")}"  class="btn-sm btn btn-default" id="btnExcel" ><i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
                                                <button type="button" data-print-element="#divprint" data-report-title="${localizer("Present Absent Report")}"  class="btn-sm btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
                                            </div>
                                        </div>
                                    </form>
                                    <div class="formappend"></div>
                                </div>
                            </div>
                        </div>
                `;
        common.setWorkspace(html);
        let bodyHtml = `<div class="row">
                        <div class="col-md-12">
                            <div class="wrapper wrapper-content animated fadeInDown no-margins no-padding padding-top-md">
                                <div id="divprint" class="ibox-content p-xl no-padding">
                                    <div class="dataTable form-inline no-margins table-responsive">
                                        <div class="table-responsive attPADetail" data-list="Attendance_Detail"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>           
                `;

        $('.formappend').append(bodyHtml);
        common.validateForm('.form-employee-preabs-search');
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
                data: { nYearValue: nYearValue, nMonthValue: nMonthValue, officeId: officeId, departmentId: departmentId, serviceTypeId: serviceTypeId, levelId: levelId, designationId: designationId },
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

        $('.form-employee-preabs-search').getReportData({
            url: rootPath + 'hrm/report/GetEmployeeInOutReport',
            beforeSend: function () {
                var officeId = $("#OfficeId").val();
                var year = $("#Year").val();
                var month = $("#Month").val();
                if (!(officeId) || !(year) || !(month)) {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: `<h4>${localizer("Please select year, month and office!")}</h4>`
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    console.log("response", response);
                    var sno = 1;
                    var year = $("#Year :selected").text();
                    var month = $('#Month :selected').text();
                    let attHtml = ``;
                    let report = response[0];
                    tester.push(report);

                    attHtml += '<table class="table table-bordered table-condensed tablepadding" style="border: 1px solid #000;border-collapse: collapse;" >';
                    attHtml += '<tbody>';
                    attHtml += '<tr>';
                    attHtml += '<td colspan="34" style="text-align:center">';
                    attHtml += '<img src=' + getFinalfilePath(report.BasicDetail[0].Logo) + ' style="width:50px;height:50px;" />';
                    attHtml += '<h5>' + report.BasicDetail[0].ReportTitle + '</h5>';
                    if (report.BasicDetail[0].ReportSub1)
                        attHtml += '<h5>' + report.BasicDetail[0].ReportSub1 + '</h5>';
                    if (report.BasicDetail[0].ReportSub2)
                        attHtml += '<h6>' + report.BasicDetail[0].ReportSub2 + '</h6>';
                    if (report.BasicDetail[0].ReportSub3)
                        attHtml += '<h6>' + report.BasicDetail[0].ReportSub3 + '</h6>';
                    if (report.BasicDetail[0].ReportAdd)
                        attHtml += '<h6>' + report.BasicDetail[0].ReportAdd + '</h6>';
                    attHtml += '<h6> ' + localizer('Present Absent Report') + '</h6>';
                    attHtml += '</td>';
                    attHtml += '</tr>';
                    attHtml += '<tr>';
                    //attHtml += `<td colspan="5"></td>`;
                    attHtml += `<td colspan="7">${localizer("Year")} : <span>` + year + `</span></td>`;
                    attHtml += `<td colspan="7">${localizer("Month")} : <span>` + month + `</span></td>`;
                    attHtml += `<td colspan="8">${localizer("Office")} : <span>` + report.BasicDetail[0].Name + `</span></td>`;
                    attHtml += `<td colspan="8">${localizer("Service Type")} : <span>` + localizer(report.BasicDetail[0].ServiceType) + `</span></td>`;
                    //attHtml += `<td colspan="5"></td>`;
                    attHtml += '</tr>';
                    attHtml += '<tr>';
                    //attHtml += `<td colspan="5"></td>`;
                    attHtml += `<td colspan="7">${localizer("Department")} : <span>` + localizer(report.BasicDetail[0].Department) + `</span></td>`;
                    attHtml += `<td colspan="7">${localizer("Level")} : <span>` + localizer(report.BasicDetail[0].Level) + `</span></td>`;
                    attHtml += `<td colspan="8">${localizer("Designation")} : <span>` + localizer(report.BasicDetail[0].Designation) + `</span></td>`;
                    attHtml += `<td colspan="8">${localizer("Employee")} : <span>` + localizer(report.BasicDetail[0].Employee) + `</span></td>`;
                    //attHtml += `<td colspan="5"></td>`;
                    attHtml += '</tr>';
                    attHtml += '</tbody>';
                    attHtml += '</table>'
                    attHtml += '<table class="table table-bordered table-condensed tablepadding" style="border: 1px solid #000;border-collapse: collapse;" >';
                    attHtml += '<thead>'
                    attHtml += '<tr>'
                    attHtml += `<th style="text-align:center;font-weight:bold;width:10px;">${localizer("S.N.")}</th>`;
                    attHtml += `<th style="text-align:center;font-weight:bold;">${localizer("Designation")}</th>`;
                    attHtml += `<th style="text-align:center;font-weight:bold;">${localizer("Employee")}</th>`;

                    let daysDetail = [];

                    if (report.employees[0]) {
                        //daysDetail = report.employees[0].attnData;
                        daysDetail = report.DaysInMonthDetail;
                    }

                    if ($('#IsAbsentOnly')[0].checked) {
                        attHtml += `<th style="text-align:center;font-weight:bold;">जम्मा अनुपस्थित</th>`;
                        attHtml += `<th style="text-align:center;font-weight: bold;" colSpan="${daysDetail.length}">Absent Days</th>`;
                    } else {
                        daysDetail.forEach(function (presentabsentheader) {
                            var DateSplit = dateMiti.getMiti(presentabsentheader.Date).split('-');
                            attHtml += '<th style="text-align:center;font-weight: bold;">' + localizer(presentabsentheader.DayName) + '</br><i>' + DateSplit[2] + '</i></th>';
                        });
                    }


                    attHtml += '</tr>';
                    attHtml += '</thead>';
                    attHtml += '<tbody>';
                    report.employees.forEach(function (presentabsent) {
                        attHtml += '<tr>';
                        attHtml += '<td style="width:10px;">' + sno + '</td>';
                        attHtml += '<td>' + presentabsent.DesignationName + '</td>';
                        attHtml += '<td>' + presentabsent.EmployeeName + '</br>[' + presentabsent.EmployeeNo + ']' + '</td>';
                        if ($('#IsAbsentOnly')[0].checked) attHtml += '<td>' + presentabsent.attnData.filter(i => i.Status.split('_')[0] === '12').length + ' days </td>';
                        if (presentabsent.attnData !== null) {
                            presentabsent.attnData.forEach(function (detail,index) {
                                let attn_status = detail.Status.split('_');
                                let attn_num = attn_status[0];
                                let attn_stat = attn_status[2];
                                let attn_stat_color = attn_status[3];
                                if ($('#IsAbsentOnly')[0].checked) {
                                    if (attn_num == '12') {
                                        attHtml += `<td class='w-70' style="background-color:${attn_stat_color}; text-align:center;">${attn_stat}</br> ${index + 1}</td>`;
                                    }
                                } else {
                                    attHtml += `<td class='w-70' style="background-color:${attn_stat_color}; text-align:center;">${attn_stat}</td>`;
                                }
                            });
                        }
                        sno++;
                        attHtml += '</tr>';
                    });

                    var reportLegend = report.legend;
                    for (let i = 0; i <= Math.floor(reportLegend.length / 10); i++) {
                        attHtml += '<tr>';
                        //attHtml += '<th colspan="2"></th>';
                        attHtml += '<th colspan="3"></th>';
                        for (let l = 0; reportLegend[(i * 10) + l]; l++) {
                            if (l == 10)
                                break;
                            var legend_title = reportLegend[(i * 10) + l].title;
                            var legend_values = legend_title.split('_');
                            attHtml += `<th colspan="3" style="background:${legend_values[3]};">${localizer(legend_values[1])} = ${legend_values[2]} </th>`;
                        }
                        attHtml += '</tr>';
                    }
                    

                    const tenantName = window.appConfig?.tenantName?.toLowerCase();

                    if (tenantName === "nepalgunjmun") {
                        attHtml +=
                            `<tr>
                            <th class="w-700" colspan="18">${localizer("Signature")} </th>
                            <th class="w-700" colspan="18">${localizer("Signature")} </th>
                        </tr>
                        <tr>
                            <td class="w-700" colspan="18">${localizer("Prepared/Printed by :")} ${rptfootNames.printName}</td>
                            <td class="w-700" colspan="18">${localizer("Authenticator Name :")} <span id="rptApprover">${rptfootNames.authenticatorName}</span></td>
                        </tr>
                        <tr>
                            <td class="w-700" colspan="18">${localizer("Designation")} : ${rptfootNames.printDesignation}</td>
                            <td class="w-700" colspan="18">${localizer("Designation")} : <span id="rptApproverPost">${rptfootNames.authenticatorDesignation}</span></td>
                        </tr>
                        <tr>
                            <td class="w-700" colspan="18">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                            <td class="w-700" colspan="18">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                        </tr>`;
                    } else {
                        attHtml +=
                            `<tr>
                            <th class="w-700" colspan="11">${localizer("Signature")} </th>
                            <th class="w-700" colspan="11">${localizer("Signature")} </th>
                            <th class="w-700" colspan="11">${localizer("Signature")} </th>
                        </tr>
                        <tr>
                            <td class="w-700" colspan="11">${localizer("Computer Printer Name :")} ${rptfootNames.printName}</td>
                            <td class="w-700" colspan="11">${localizer("Recommender Name :")} <span id="rptRecommender">${rptfootNames.recommenderName}</span></td>
                            <td class="w-700" colspan="11">${localizer("Authenticator Name :")} <span id="rptApprover">${rptfootNames.authenticatorName}</span></td>
                        </tr>
                        <tr>
                            <td class="w-700" colspan="11">${localizer("Designation")} : ${rptfootNames.printDesignation}</td>
                            <td class="w-700" colspan="11">${localizer("Designation")} : <span id="rptRecommenderPost">${rptfootNames.recommenderDesignation}</span></td>
                            <td class="w-700" colspan="11">${localizer("Designation")} : <span id="rptApproverPost">${rptfootNames.authenticatorDesignation}</span></td>
                        </tr>
                        <tr>
                            <td class="w-700" colspan="11">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                            <td class="w-700" colspan="11">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                            <td class="w-700" colspan="11">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                        </tr>`;
                    }
                   
                    attHtml += '</tbody>';
                    attHtml += ' </table>';
         
                    $('[data-list="Attendance_Detail"]').html(attHtml);

                    $("#rptRecommender").text(report.BasicDetail[0].RptRecommender);
                    $("#rptRecommenderPost").text(report.BasicDetail[0].RptRecommenderPost);
                    $("#rptApprover").text(report.BasicDetail[0].RptApprover);
                    $("#rptApproverPost").text(report.BasicDetail[0].RptApproverPost);

                    hideLoader();
                }, false);
            }
        });
    }
};
$(document).ready(function () {
    employee_presentAbsent_report.init();
});

const tester = [];