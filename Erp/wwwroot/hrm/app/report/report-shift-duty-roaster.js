var shiftDutyRosterreport = {
    shifts: [],
    data: [],
    leaves: [],
    OfficeId: null,
    startDate: null,
    endDate: null,
    grid: null,
    //form: '#form-employeeDutyRoster',

    init: function () {
        $(document).on('click', '[data-nav="report-shiftduty-roaster"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="report-shiftduty-roaster"]');
            common.setTitle(localizer('Shift Duty Roaster Report'));
            shiftDutyRosterreport.layout();
            shifts = [];
            startDate = null;
            endDate = null;
            OfficeId = null;
            $('#btnExcel').exportDataToExcel();
            $('#btnPrint').bindPrintElementEvent(true);
            
        });
    },

    layout: function () {
        let html = `
                    <div class="row sub-module-container">
                        <div class="col-md-12">
                            <div class="card-body">
                                <form id="form-shiftDutyRosterreport">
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
                                                    <option value="">${localizer("-- All --")}</option>
                                                </select>
                                            </div>
                                    </div>
                                    <div class="row">
                                        <div class="form-group col-md-3">
                                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}*" id="OfficeId" name="OfficeId"></select>
                                        </div>
                                        <div class="form-group col-md-3">
                                                <input type="text" class="fc form-control-sm mask-np-date" data-req="true" id="FromDate" data-label="${localizer("From Miti")}" />
                                        </div>
                                        <div class="form-group col-md-3">
                                                <input type="text" class="fc form-control-sm mask-np-date" id="ToDate" data-req="true" data-label="${localizer("To Miti")}" />
                                        </div>
                                    </div>
                                    <div class="row">
                                        <div class="form-group col-md-6" style="margin-top:22px">
                                            <button type="submit" id="submit" class="btn btn-sm btn-primary btn-ticket-report"> <i class="fa fa-search"></i></button>
                                            <button type="button" class="btn-sm collapsed btn btn-default " data-toggle="collapse" data-target="#data-collapse" aria-expanded="false"><i class="fa fa-filter"></i> ${localizer("Additional search option")}</button>
                                            <button type="button" data-print-element="#divprint" data-report-title="${localizer("Shift Duty Roaster Report")}" class="btn-sm btn btn-default" id="btnExcel"> <i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
                                            <button type="button" data-print-element="#divprint" data-report-title="${localizer("Shift Duty Roaster Report")}" class="btn-sm btn btn-default" id="btnPrint"> <i class="fa fa-print"></i> ${localizer("Print")}</button>
                                        </div>
                                    </div>
                                </form>
                                <div class="formappend"></div>                        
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
                                    <table class="table table-bordered table-condensed" style="border: 1px solid #000;border-collapse: collapse;">
                                        <thead>
                                            <tr>
                                                <td colspan="34" style="text-align:center">
                                                    <img src="/common/images/no-image.png" Id="logo" style="width:50px;height:50px;"/>
                                                    <h5 id="reportTitle"></h5>
                                                    <h5 id="reportSub1"></h5>
                                                    <h6 id="reportSub2"></h6>
                                                    <h6 id="reportSub3"></h6>
                                                    <h6 id="reportAdd"></h6>
                                                    <h6>${localizer("Shift Duty Roaster Report")}</h6>
                                                    <h5><span id="fromdate"></span> ${localizer("Date From")} <span id="todate"></span>${localizer("Date To")}</h5>
                                                    <h5 id="officeName"></h5>
                                                </td>
                                            </tr>    
                                        </thead>
                                    </table>
                                    <br />
                                    <div class="table-responsive row shiftdutyroasterDetail" Id="shiftdutyroasterDetail"></div>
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
        $('.formappend').append(bodyHtml);
        common.validateForm('#form-shiftDutyRosterreport');
        $(".chosen-select").chosen({ width: "100%" });
        //common.validateForm(shiftDutyRosterreport.form);
        $("#FromDate").val(dateMiti.mitiFor());

        office.getDROffice(function (response) {
            $("#OfficeId").loadList({
                source: response,
            });
            if (response.length === 1) {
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
        $('#LevelId').on('change', function () {
            let levelId = $('#LevelId').val();
            if (levelId > 0) {
                designation.get(function (dgdata) {
                    $('#DesignationId').loadList({
                        source: (dgdata[0].DesignationDetail || []).filter(x => x.LevelId === parseInt(levelId)),
                        optionalLabel: localizer('-- All --')
                    });
                    $('#DesignationId').trigger('chosen:updated');
                })
            }
        });

        $("#form-shiftDutyRosterreport").getReportData({
            url: rootPath + 'hrm/report/getemployeedutyrostershiftsreport',
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    //console.log(response);
                    let empBasicDetail = response[0].BasicDetail[0];
                    let dates = response[0].DatesBetweenTwoDates;
                    let dutyroasters = response[0].DutyRosters;
                    let dayoffs = response[0].DayOffs;
                    let holidays = response[0].Holidays;
                    let leaves = response[0].Leaves;
                    let visits = response[0].Visits;
                    let atts = response[0].EmpAtt;
                    let employees = response[0].Employees;
                    var sno = 1;
                    //Header
                    $("#logo").attr('src', getFinalfilePath(empBasicDetail.Logo));
                    $("#reportTitle").text(empBasicDetail.ReportTitle);
                    $("#reportSub1").text(empBasicDetail.ReportSub1);
                    $("#reportSub2").text(empBasicDetail.ReportSub2);
                    $("#reportSub3").text(empBasicDetail.ReportSub3);
                    $("#reportAdd").text(empBasicDetail.ReportAdd);
                    $("#fromdate").text(dateMiti.getMiti(empBasicDetail.FromDate));
                    $("#todate").text(dateMiti.getMiti(empBasicDetail.ToDate));
                    $("#officeName").text(empBasicDetail.OfficeName);
                    $("#rptRecommender").text(empBasicDetail.RptRecommender);
                    $("#rptRecommenderPost").text(empBasicDetail.RptRecommenderPost);
                    $("#rptApprover").text(empBasicDetail.RptApprover);
                    $("#rptApproverPost").text(empBasicDetail.RptApproverPost);

                    var attHtml = '';
                    attHtml += '<table class="table table-bordered table-condensed" style="border: 1px solid #000;border-collapse: collapse;" >';
                    attHtml += '<thead>'
                    attHtml += '<tr>'
                    attHtml += `<th style="text-align:center;font-weight:bold;width:5px;">${localizer("S.N.")}</th>`;
                    attHtml += `<th style="text-align:center;font-weight:bold;width:5px;">${localizer("Designation")}</th>`;
                    attHtml += `<th style="text-align:center;font-weight:bold;width:5px;">${localizer("Employee")}</th>`;
                    attHtml += `<th></th>`;
                    dates.forEach(function (data) {
                        let mitiVal = dateMiti.getMiti(data.dateValue);
                        let headerMiti = mitiVal.substring(mitiVal.indexOf('-') + 1);
                        attHtml += '<th style="text-align:center;font-weight:bold;width:15px;">' + localizer(data.DayName) + '<br />' + headerMiti + '</th>';
                    });
                    attHtml += '</tr>';
                    attHtml += '</thead>';
                    attHtml += '<tbody>';
                        employees.forEach(function (de) {
                            attHtml += '<tr>';
                            attHtml += '<td style="width:5px;text-align:center;">' + sno + '</td>';
                            attHtml += '<td style="width:15px;text-align:center">' + de.DesignationName + '</td>';
                            attHtml += '<td style="width:15px;text-align:center">' + de.Name + '<br />[' + de.EmployeeNo + ']' + '</td>';
                            attHtml += '<td style="text-align:center;font-weight:bold;width:10px;">सि:<br />आ:<br />ग:<br />क.स:</td>';
                            //dutyroasters.forEach(function (detaildutyroaster) {
                            //    dates.forEach(function (date) {
                            //        if (employees.EmployeeId === detaildutyroaster.EmployeeId && date.dateValue === detaildutyroaster.Date) {
                            //            attHtml += '<td style="width:15px;text-align:center">' + detaildutyroaster.ShiftDutyRoasterName + '</td>';
                            //        }
                            //    })
                                
                            //});
                            dates.forEach(function (dd) {
                                let droaster = (dutyroasters || []).filter(x => x.EmployeeId === de.EmployeeId && dd.dateValue === x.Date);
                                let drName = droaster.map(x => x.ShiftDutyRoasterName);
                                let doName = (dayoffs || []).filter(x => x.EmployeeId === de.EmployeeId && dd.dateValue === x.Date).map(x => x.DayOffName);
                                let hName = (holidays || []).filter(x => x.EmployeeId === de.EmployeeId).find(x => moment(dd.dateValue).isBetween(x.DateFrom, x.DateTo, null, '[]'));
                                //let lName = (leaves || []).filter(x => x.EmployeeId === de.EmployeeId && (x.FromDate >= dd.dateValue && x.ToDate <= dd.dateValue)).map(x => x.LeaveName);
                                let lName = (leaves || []).filter(x => x.EmployeeId === de.EmployeeId).find(x => moment(dd.dateValue).isBetween(x.DateFrom, x.DateTo, null, '[]'));
                                //let vName = (visits || []).filter(x => x.EmployeeId === de.EmployeeId && (x.FromDate >= dd.dateValue && x.ToDate <= dd.dateValue)).map(x => x.VisitName);
                                let vName = (visits || []).filter(x => x.EmployeeId === de.EmployeeId).find(x => moment(dd.dateValue).isBetween(x.DateFrom, x.DateTo, null, '[]'));
                                //let dArray = [...drName, ...doName, ...lName, ...vName];
                                let color = dd.DayName == 'Sat' ? '#0E9AEF' : hName ? '#52BE80' :  lName ? '#23C6C8' : vName ? '#F8AC59' : '#FFFFFF'
                                let dArray = [...drName, ...doName, hName ? hName.Alias + '<br>' : lName ? lName.LeaveName + '<br>' : vName ? vName.VisitName + '<br>' : ''];
                                let dDetails = dArray[0] !== '' ? dArray.join(" <br>") : "No Shift<br>";
                                //if (dArray[0]) {
                                //    dDetails = dArray.join(" <br>");
                                //}
                                let empatts = (atts || []).filter(x => x.EmployeeId === de.EmployeeId && dd.dateValue === x.dateValue);
                                let chkIn = empatts.map(x => x.CheckIn);
                                let chkOut = empatts.map(x => x.CheckOut);
                                let workedHour = calculateWorkTime((empatts[0].WorkedHour || 0), false, true);

                                if (droaster && droaster[0] && !droaster[0].IsOff && !chkIn[0] && color == '#FFFFFF')
                                    color = '#Ed5565';

                                attHtml += `<td style="width:15px;text-align:center; background-color: ${color};">` + '<b><u>' + dDetails + '</u></b>' + chkIn[0] + '<br>' + chkOut[0] + `<br />${workedHour}</td>`;
                            });
                            sno++;
                        attHtml += '</tr>';
                    });

                    attHtml += '</tbody>';
                    attHtml += ' </table>';
                    $('.shiftdutyroasterDetail').html(attHtml);
                });
            }
        });


    }

}

$(document).ready(function () {
    shiftDutyRosterreport.init();
});

//function tagBoxEditorTemplate(cellElement, cellInfo) {

//    return $("<div>").dxTagBox({
//        dataSource: shiftDutyRosterreport.shifts,
//        value: cellInfo.value,
//        valueExpr: "Id",
//        displayExpr: "Name",
//        disabled: cellInfo.column.IsInLeave,
//        searchTimeout: 1,
//        //showSelectionControls: true,
//        //maxDisplayedTags: 3,
//        //showMultiTagOnly: false,
//        //applyValueMode: "useButtons",
//        searchEnabled: true,
//        onValueChanged: function (e) {
//            if ((e.value).includes(-1) && e.value.length > 1) {
//                common.displayError("Dayoff and shift cannot be in a same day.");
//            }
//            else {
//                cellInfo.setValue(e.value);
//            }
//        },
//        onSelectionChanged: function (e) {
//            cellInfo.component.updateDimensions();
//        }
//    });
//}