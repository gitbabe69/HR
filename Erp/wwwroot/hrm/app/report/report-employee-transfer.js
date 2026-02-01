var employeeTransfer = {
    init: function () {
        $(document).on('click', '[data-nav="employee-transfer-report"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="employee-transfer-report"]');
            common.setTitle(localizer('Employee Transfer Report'));
            employeeTransfer.layout();
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                            <form class="form-employee-transfer">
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
                                        <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer('From Miti')}" id="FromMiti" name="DateFrom" />
                                    </div>
                                    <div class="form-group col-md-3">
                                        <input type="text" class="form-control form-control-sm mask-np-date " data-label="${localizer('To Miti')}" id="ToMiti" name="DateTo"/>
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
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Transfer Type")}" id="TransferTypeId" name="TransferTypeId">
                                            <option value="">${localizer("-- Transfer Type --")}</option>
                                        </select>
                                    </div>
                                    <div class="form-group col-md-6" style="margin-top:22px">
                                        <button type="submit" id="submit" class="btn-sm btn btn-primary btn-ticket-report"><i class="fa fa-search"></i></button>`;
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
                                                    <h5>${localizer("Employee Transfer Report")}</h5>
                                                    <h5> <span id="fromdate"></span> ${localizer("Date From")} <span id="todate"></span>${localizer("Date To")}</h5>
                                                    
                                                </td>
                                            </tr>
                                    </table>
                                            
                                    <br />
                                    <div class="row" Id="transferSummary"></div>
                                     <br /><br />
                                    <table id="dtEmployeeTransfer" class="table" >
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
                                                    <h5>${localizer("Employee Transfer Report")}</h5>
                                                    <h5> <span id="fromdate"></span> ${localizer("Date From")} <span id="todate"></span>${localizer("Date To")}</h5>
                                                    
                                                </td>
                                            </tr>
                                    </table>
                                            
                                    <br />
                                    <div class="row" Id="transferSummary"></div>
                                     <br /><br />
                                    <table id="dtEmployeeTransfer" class="table" >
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

        let transferSummary =
            `<div class="col-md-12">
                                <div class="row">
                                    <div class="col-md-12">
                                        <h4>${localizer("Transfer List")}</h4>
                                    </div>
                                </div>
                                <div class="table-responsive">
                                    <table class="table table-sm table-hover table-striped table-bordered" id="AttendanceTable">
                                        <thead class="text-black theadlist" data-list="Attendance_Header_List" >
                                            <tr>
                                                <th>${localizer("S.N.")}</th>
                                                <th>${localizer("Employee")}</th>
                                                <th>${localizer("Transfer Date")}</th>
                                                <th>${localizer("Transfer Type")}</th>
                                                <th>${localizer("Office From")}</th>
                                                <th>${localizer("Office To")}</th>
                                                <th>${localizer("Remarks")}</th>
                                            </tr>                                            
                                        </thead>
                                        <tbody data-list="EmployeeTransfer_List">
                                            <tr>
                                                <td colspan="7" center>${localizer('Record Not Found')}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>`;
        $('#transferSummary').append(transferSummary);

        common.validateForm('.form-employee-transfer');
        $(".chosen-select").chosen({ width: "100%" });

        $('#FromMiti, #ToMiti, #OfficeId, #DepartmentId, #ServiceTypeId, #LevelId, #DesignationId').on('change', function () {
            let nDateFromValue = $('#FromMiti').val();
            let nDateToValue = $('#ToMiti').val();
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

            if (!(nDateFromValue) || !(nDateToValue) || !(officeId)) {
                $('#EmployeeId').empty();
                $('#EmployeeId').append($('<option>', { value: '', text: localizer('-- Select office first --') }, '</option>'))
                $('#EmployeeId').trigger('chosen:updated');
                return false;
            }
            $.ajax({
                url: rootPath + "hrm/employee/LoadEmployeeDropdown",
                data: { nFromDate: nDateFromValue, nToDate: nDateToValue, officeId: officeId, departmentId: departmentId, serviceTypeId: serviceTypeId, levelId: levelId, designationId: designationId },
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

        department.get(function (response) {
            $("#DepartmentId").loadList({
                source: response,
                optionalLabel: localizer('-- All --')
            });
        });

        serviceType.get(function (response) {
            $("#ServiceTypeId").loadList({
                source: response,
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


        commonCall.transferType(function (response) {
            response.splice(0, 0, { Id: 0, Name: localizer("All") });
            response.forEach(function (response) {
                response.Name = localizer(response.Name);
            });
           $("#TransferTypeId").loadList({
                source: response,
                optionalLabel: false,
                afterLoad: function () {
                    response.splice(0, 1);
                }
            });
        });

        $('.form-employee-transfer').getReportData({
            url: rootPath + 'hrm/report/getemployeetransferreport',
            method: 'post',
            beforeSend: function () {
                let nDateFromValue = $('#FromMiti').val();
                let nDateToValue = $('#ToMiti').val();
                var officeId = $("#OfficeId").val();
                if (nDateFromValue === '' || nDateToValue === '' || officeId === "") {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: `<h4>${localizer("Please select Date and Office !")}</h4>`
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    let data = response[0].TransferDetailReport[0];  
                    
                    $("#logo").attr('src', getFinalfilePath(data.BasicDetail[0].Logo));
                    $("#reportTitle").text(data.BasicDetail[0].ReportTitle);
                    $("#reportSub1").text(data.BasicDetail[0].ReportSub1);
                    $("#reportSub2").text(data.BasicDetail[0].ReportSub2);
                    $("#reportSub3").text(data.BasicDetail[0].ReportSub3);
                    $("#reportAdd").text(data.BasicDetail[0].Address);
                    $("#fromdate").text(dateMiti.getMiti(data.BasicDetail[0].DateFrom));
                    $("#todate").text(dateMiti.getMiti(data.BasicDetail[0].DateTo));
                    $("#rptRecommender").text(data.BasicDetail[0].RptRecommender);
                    $("#rptRecommenderPost").text(data.BasicDetail[0].RptRecommenderPost);
                    $("#rptApprover").text(data.BasicDetail[0].RptApprover);
                    $("#rptApproverPost").text(data.BasicDetail[0].RptApproverPost);
                    //$("#employee").text(data.BasicDetail[0].Employee + ' [' + data.BasicDetail[0].EmployeeNo + ']');

                    let transferSummaryHtml = ``;
                    let transferSummaryData = Enumerable.from(data.TransferDetail).toArray();
                    if (data.TransferDetail === null) {
                        transferSummaryHtml +=
                            `<tr>
                                <td colspan="7" center>${localizer('Record Not Found')}</td>
                            </tr>`;
                    }
                    else {
                        let transferSummDataCount = transferSummaryData.length;
                        let sno = 1;
                        for (let asd = 0; asd < transferSummDataCount; asd++) {
                            let Name = transferSummaryData[asd].employeeName + ' [ ' + transferSummaryData[asd].EmployeeNo + '  ]';
                            transferSummaryHtml +=
                                `<tr>
                                    <td>${sno}</td>
                                    <td>${Name}</td>
                                    <td>${dateMiti.getMiti(transferSummaryData[asd].ServiceDate)}</td >
                                    <td>${localizer(transferSummaryData[asd].TransferName)}</td>
                                    <td> ${transferSummaryData[asd].frOffice}<br/><br/>
                                        ${transferSummaryData[asd].frDepartment}<br/>
                                        ${transferSummaryData[asd].frServiceType}<br/>
                                        ${transferSummaryData[asd].frLevel}<br/>
                                        ${transferSummaryData[asd].frDesignation}              
                                    </td>
                                     <td>${transferSummaryData[asd].toOffice}<br/><br/>
                                        ${transferSummaryData[asd].toDepartment}<br/>
                                        ${transferSummaryData[asd].toServiceType}<br/>
                                        ${transferSummaryData[asd].toLevel}<br/>
                                        ${transferSummaryData[asd].toDesignation}
                                    </td>
                                    
                                    <td></td>                                   
                                </tr>`;
                            sno++;
                        }
                    }
                    $('[data-list="EmployeeTransfer_List"]').html(transferSummaryHtml);

                });

                hideLoader();
            }
        });
    }
}
$(document).ready(function () {
    employeeTransfer.init();
});