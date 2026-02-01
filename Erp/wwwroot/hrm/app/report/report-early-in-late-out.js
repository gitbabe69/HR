var employeeEarlyInLateOut = {
    init: function () {
        $(document).on('click', '[data-nav="employee-early-in-late-out"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="employee-early-in-late-out"]');
            common.setTitle(localizer("Employee Early In Late Out"));
            employeeEarlyInLateOut.layout();
            $('#btnExcel').exportDataToExcel();
            $('#btnPrint').bindPrintElementEvent(true);
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                            <form class="form-employee-earlyinlateout">
                                <div class="row" >
                                    <div class="form-group col-md-3">
                                        <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("Date")}" id="Date" />
                                    </div>
                                    <div class="form-group col-md-3">
                                         <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}" id="OfficeId"></select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Early In/Late Out")}" id="InOut">
                                            <option value="">${localizer("-- Select --")}</option>
                                            <option value="1">${localizer("Early In")}</option>
                                            <option value="2">${localizer("Late Out")}</option>
                                        </select>
                                    </div>
                                    <div class="form-group col-md-3">
                                       <input type="time" class="form-control" data-label="${localizer('Time')}" name="Time" id="Time" value="" data-req="true"/>
                                    </div>
                                </div>                                
                                <div class="row">
                                    <div class="form-group col-md-6" style="margin-top:22px">
                                        <button type="submit" id="submit" class="btn-sm btn btn-primary"><i class="fa fa-search"></i></button>                                               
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
                                                    <h6>${localizer("Employee Early In Late Out")}</h6>
                                                    <h6><span id="SelectedDate"></span> <span id="TimeSelected"></span> <span id="CheckInCheckOut"></span></h6>
                                                </td>
                                            </tr>    
                                        </thead>
                                    </table>
                                    <br />
                                    <div class="row employeeInOutDetail" Id="employeeInOutDetail">
                                        <div class="col-md-12">                                           
                                            <div class="table-responsive">
                                                <table class="table table-sm table-hover table-striped table-bordered">
                                                    <thead class="text-black theadlist">
                                                        <tr>
                                                            <th>${localizer("S.N.")}</th>
                                                            <th>${localizer("Designation")}</th>
                                                            <th>${localizer("Employee Name")}</th>
                                                            <th>${localizer("Punching Time")}</th>                                            
                                                        </tr>
                                                    </thead>
                                                    <tbody data-list="employeeInOut_List">
                                                        <tr >
                                                            <td colspan="4" center>${localizer("Record Not Found")}</td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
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

        common.validateForm('.form-employee-earlyinlateout');

        $(".chosen-select").chosen({ width: "100%" });

        office.get(function (response) {
            $("#OfficeId").loadList({
                source: response.OfficeDetail,
            });
            if (response.length === 1) {
                $("#OfficeId option:eq(1)").attr("selected", "selected");
                $('#OfficeId').trigger('chosen:updated');
                $('#OfficeId').trigger('change');
            }
        },null,null,null,null);

        $('.form-employee-earlyinlateout').getReportData({
            url: rootPath + 'hrm/report/getearlyinlateoutreport',
            beforeSend: function () {
                var officeId = $("#OfficeId").val();
                var date = $("#Date").val();
                var inout = $("#InOut").val();
                var Time = $("#Time").val();
                if (officeId === "" || date === "" || inout === "" || Time === "") {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: '<h4>Please select the Date , office , InOut and Time</h4>'
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    
                    let empBasicDetail = response[0].BasicDetail[0];
                    let employeeInOutDetail = response[0].EmployeeInOut;
                    //Header
                    $("#logo").attr('src', getFinalfilePath(empBasicDetail.Logo));
                    $("#reportTitle").text(empBasicDetail.ReportTitle);
                    $("#reportSub1").text(empBasicDetail.ReportSub1);
                    $("#reportSub2").text(empBasicDetail.ReportSub2);
                    $("#reportSub3").text(empBasicDetail.ReportSub3);
                    $("#reportAdd").text(empBasicDetail.ReportAdd);
                    $("#rptRecommender").text(empBasicDetail.RptRecommender);
                    $("#rptRecommenderPost").text(empBasicDetail.RptRecommenderPost);
                    $("#rptApprover").text(empBasicDetail.RptApprover);
                    $("#rptApproverPost").text(empBasicDetail.RptApproverPost);
                    $("#SelectedDate").text(dateMiti.getMiti(empBasicDetail.Date));                   
                    $("#TimeSelected").text(empBasicDetail.Time);
                    let InOutSelection = $('#InOut option:selected').text()
                    $("#CheckInCheckOut").text(InOutSelection);
                    let employeeInOuthtml = ``;
                    let recordFound = false;
                    for (let e = 0; employeeInOutDetail[e]; e++) {
                        if (employeeInOutDetail[e].PunchingTime !== '') {
                            employeeInOuthtml +=
                                `<tr>
                                    <td>${(e + 1)}</td>
                                    <td>${employeeInOutDetail[e].DesignationName}</td>
                                    <td>${employeeInOutDetail[e].EmployeeName}</td>
                                    <td>${employeeInOutDetail[e].PunchingTime}</td>
                                </tr>`;
                            if (!recordFound) {
                                recordFound = true;
                            }
                        }  
                        
                    }
                    if (!recordFound) {
                        employeeInOuthtml +=
                            `<tr>
                                    <td colspan="4" center>${localizer('Record Not Found')}</td>
                                <tr>`;
                    }
                    
                    $('[data-list="employeeInOut_List"]').html(employeeInOuthtml);
                    hideLoader();
                })
            }
        });

    }
}
$(document).ready(function () {
    employeeEarlyInLateOut.init();
});