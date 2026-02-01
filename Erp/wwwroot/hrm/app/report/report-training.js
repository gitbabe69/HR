var trainingReport = {
    init: function () {
        $(document).on('click', '[data-nav="training-report"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="training-report"]');
            common.setTitle(localizer("Training Report"));
            trainingReport.layout();
            $('#btnExcel').exportDataToExcel();
            $('#btnPrint').bindPrintElementEvent();
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                            <form class="form-training-search">                                
                                <div class="row">                                   
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Fiscal Year")}*" id="FiscalYearId" name="FiscalYearId"></select>
                                    </div>                                    
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Department")}*" id="DepartmentId"></select>
                                    </div>
                                    <div class="form-group col-md-3">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Training")}*" id="TrainingId" name="TrainingId">
                                            <option>${localizer("-- Select Department First --")}</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="form-group col-md-6" style="margin-top:22px">
                                        <button type="submit" id="submit" class="btn-sm btn btn-primary btn-ticket-report"><i class="fa fa-search"></i></button>                                          
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Training Report")}" class="btn-sm btn btn-default" id="btnExcel"><i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
                                        <button type="button" data-print-element="#divprint" data-report-title="${localizer("Training Report")}" class="btn-sm btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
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
                                    <table class="table table-bordered table-condensed" style="border:0">
                                        <thead>
                                            <tr class="no-borders bg-white">
                                                <td colspan="9" class="no-borders bg-white text-center">
                                                    <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;"/>                                                
                                                    <h5>${localizer("Training Report")}</h5>
                                                    <h5 id="Department"></h5>
                                                    <h5 id="FiscalYear"></h5>                                                                                                                                                     
                                                    <h5> (<span id="fromdate"></span> ${localizer("Date From")} <span id="todate"></span>${localizer("Date To")})</h5>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td colspan="2">${localizer("Training Name")} : <span id="TrainingName"></span></td>
                                                <td colspan="2">${localizer("Place")} : <span id="Place"></span></td>
                                                <td colspan="2">${localizer("Total Number Of Trainee")} : <span id="TotalNumberOfTrainee"></span></td>
                                                <td colspan="2">${localizer("Trainer")} : <span id="Trainer"></span></td>
                                            </tr>                                           
                                    </table>
                                    <br />
                                    <div class="row" Id="traineeDetail">
                                        <div class="col-md-12">
                                                    <div class="row">
                                                        <div class="col-md-12">
                                                            <h4>${localizer("Trainee Detail")}</h4>
                                                        </div>
                                                    </div>
                                                    <div class="table-responsive">
                                                        <table class="table table-sm table-hover table-striped table-bordered">
                                                            <thead class="text-black theadlist" data-list="VisitType_Header">
                                                                <tr>
                                                                    <th>${localizer("S.N.")}</th>
                                                                    <th>${localizer("Name")}</th>
                                                                    <th>${localizer("Gender")}</th>
                                                                    <th>${localizer("Designation")}</th>
                                                                    <th>${localizer("Address")}</th>
                                                                    <th>${localizer("District")}</th>
                                                                    <th>${localizer("Source")}</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody data-list="training_List">
                                                                <tr>
                                                                    <td colspan="5" center>${localizer("Record Not Found")}</td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </div>
                                    </div>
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
        $('.formappend').append(bodyHtml);

        
        common.validateForm('.form-training-search');

        $(".chosen-select").chosen({ width: "100%" });       

        fiscalyear.get(function (response) {
            let options = `<option value ="">${localizer("-- Select --")}</option>`;
            (response || []).forEach(x => {
                options += `<option value="${x.Id}" ${x.IsActive ? 'selected' : response.length === 1 ? 'selected' : ''} data-start='${x.Start}'>${x.Name}</option>`;
            });
            $("#FiscalYearId").html(options).trigger("change");
            $('#FiscalYearId').trigger('chosen:updated');
        });

        office.get(function (response) {
            $("#OfficeId").loadList({
                source: response.OfficeDetail
            })
        });

        department.get(function (response) {
            $("#DepartmentId").loadList({
                source: response,
                optionalLabel: localizer('-- Select --')
            });
        });

        $("#DepartmentId").on('change', function () {
            var departmentId = $(this).val();
            training.get(function (response) {
                $("#TrainingId").loadList({
                    source: (response || []).filter(x => x.DepartmentId === parseInt(departmentId))
                });
            });
        })
       

        $('.form-training-search').getReportData({
            url: rootPath + 'hrm/report/gettrainingreport',
            method: 'post',
            beforeSend: function () {
                let fiscalYearId = $('#FiscalYearId').val();
                let officeId = $("#OfficeId").val();
                let departmentId = $('#DepartmentId').val();
                let trainingId = $('#TrainingId').val();
                if (fiscalYearId === '' || departmentId === '' || trainingId === '' || officeId === '') {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: fiscalYearId === '' ? `<h4>${localizer("Please select fiscal year!")}</h4>` : departmentId === '' ? `<h4>${localizer("Please select department!")}</h4>` : trainingId === '' ? `<h4>${localizer("Please select the training!")}</h4>` : `<h4>${localizer("Please select the office!")}</h4>`
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    let officeDetail = response[0].BasicDetail[0];
                    //Header
                    
                    $("#Department").text(officeDetail.DepartmentName);
                    $("#FiscalYear").text(officeDetail.FiscalYearName);
                    $("#fromdate").text(dateMiti.getMiti(officeDetail.DateFrom));
                    $("#todate").text(dateMiti.getMiti(officeDetail.DateTo));

                    $("#TrainingName").text(officeDetail.TrainingName);
                    $("#Place").text(officeDetail.Place);
                    $("#TotalNumberOfTrainee").text(officeDetail.TotalTraineeCount);
                    $("#Trainer").text(officeDetail.Trainer);

                    $("#rptRecommender").text(officeDetail.RptRecommender);
                    $("#rptRecommenderPost").text(officeDetail.RptRecommenderPost);
                    $("#rptApprover").text(officeDetail.RptApprover);
                    $("#rptApproverPost").text(officeDetail.RptApproverPost);

                    let trainingHtml = ``;
                    let trainerData = response[0].TrainerDetail;
                    if (trainerData === null) {
                        trainingHtml +=
                            `<tr>
                                <td colspan="7" center>${localizer('Record Not Found')}</td>
                            <tr>`;
                    }
                    else {
                        for (let td = 0; trainerData[td]; td++) {
                            trainingHtml +=
                                `<tr>
                                    <td>${td + 1}</td>
                                    <td>${trainerData[td].Trainee}</td>
                                    <td>${trainerData[td].Gender}</td>
                                    <td>${trainerData[td].Designation}</td>
                                    <td>${trainerData[td].Address}</td>
                                    <td>${trainerData[td].DistrictName}</td>
                                    <td>${trainerData[td].Source}</td>
                                </tr>`;
                        }
                    }
                    $('[data-list="training_List"]').html(trainingHtml);

                });
                hideLoader();
            }
        });

    }
}
$(document).ready(function () {
    trainingReport.init();
});