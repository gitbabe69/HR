var totEmpAsPerSerTyAndGen = {
    init: function () {
        $(document).on('click', '[data-nav="employee-sertype-gen"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="employee-sertype-gen"]');
            common.setTitle(localizer("Employee Total As Per ServiceType And Gender Report"));
            totEmpAsPerSerTyAndGen.layout();
            $('#btnExcel').exportDataToExcel();
            $('#btnPrint').bindPrintElementEvent(true);
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <form class="form-total-employee-search">
                            <div class="row">
                                <div class="form-group col-md-3">
                                    <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("To Miti")}" id="Date" />
                                </div>
                                <div class="form-group col-md-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}" id="OfficeId"></select>
                                </div>
                            </div>
                            <div class="row">
                                <div class="form-group col-md-6" style="margin-top:22px">
                                    <button type="submit" id="submit" class="btn-sm btn btn-primary btn-ticket-report"><i class="fa fa-search"></i></button>
                                    <button type="button" data-print-element="#divprint" data-report-title="${localizer("Employee Total As Per ServiceType And Gender Report")}" class="btn-sm btn btn-default" id="btnExcel"><i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
                                    <button type="button" data-print-element="#divprint" data-report-title="${localizer("Employee Total As Per ServiceType And Gender Report")}" class="btn-sm btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
                                </div>
                            </div>
                        </form>
                        <div class="formappend"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);

        let bodyHtml = `<div class="row">
                        <div class="col-lg-12">
                            <div class="wrapper wrapper-content animated fadeInDown no-margins no-padding padding-top-md">
                                <div id="divprint" class="ibox-content p-xl no-padding">
                                    <div id="printpage" class="dataTable form-inline no-margins table-responsive">
                                        <div class="table-responsive">
                                            <table class="table table-bordered table-condensed" style="border: 1px solid #CCC;border-collapse: collapse;">
                                                <tbody>
                                                    <tr>
                                                        <td colspan="11" style="text-align:center;">
                                                            <img src="/common/images/no-image.png" Id ="logo" style="width:60px;height:60px;"/>
                                                            <h4 id="reportTitle"></h4>
                                                            <h4 id="reportSub1"></h4>
                                                            <h5 id="reportSub2"></h5>
                                                            <h5 id="reportSub3"></h5>
                                                            <h5 id="reportAdd"></h5>
                                                            <h5>${localizer("Employee Total As Per ServiceType And Gender Report")}</h5>
                                                            मिति <span id="datetime"></span> सम्मको कार्यरत कर्मचारीरुको बिबरण
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td>${localizer("Office")} : <span id="office"></span></td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                            <div class="row" Id ="attendanceSummary"></div>
                                            <br/><br/>
                                            <table id="dtAttendanceSign" class="table">
                                                <thead>
                                                    <tr>
                                                        <th></th>
                                                        <th colspan="3">${localizer("Signature")} </th>
                                                        <th colspan="3">${localizer("Signature")} </th>
                                                        <th colspan="3">${localizer("Signature")} </th>
                                                        <th></th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                     <tr>
                                                        <td></td>
                                                        <td colspan="3">${localizer("Computer Printer Name :")} ${rptfootNames.printName}</td>
                                                        <td colspan="3">${localizer("Recommender Name :")} <span id="rptRecommender">${rptfootNames.recommenderName}</span></td>
                                                        <td colspan="3">${localizer("Authenticator Name :")} <span id="rptApprover">${rptfootNames.authenticatorName}</span></td>
                                                        <td></td>
                                                    </tr>
                                                    <tr>
                                                        <td></td>
                                                        <td colspan="3">${localizer("Designation")} : ${rptfootNames.printDesignation}</td>
                                                        <td colspan="3">${localizer("Designation")} : <span id="rptRecommenderPost">${rptfootNames.recommenderDesignation}</span></td>
                                                        <td colspan="3">${localizer("Designation")} : <span id="rptApproverPost">${rptfootNames.authenticatorDesignation}</span></td>
                                                        <td></td>
                                                    </tr>
                                                    <tr>
                                                        <td></td>
                                                        <td colspan="3">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                        <td colspan="3">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                        <td colspan="3">${localizer("Date")} : ${(rptfootNames.printDate ? dateMiti.getMiti(new Date()) : "")}</td>
                                                        <td></td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>                 
                `;
        $('.formappend').append(bodyHtml);
        let attendanceSummary =
            `<div class="col-md-12">
                <div class="table-responsive">
                    <table class="table table-sm table-hover table-striped table-bordered" style="text-align:center;">
                        <tbody data-list="AttendanceDetail_List" id="AttendanceDetail_List">
                            <tr>
                                <td center>${localizer("Record Not Found")}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>`;
        $('#attendanceSummary').append(attendanceSummary);

        common.validateForm('.form-total-employee-search');
        $(".chosen-select").chosen({ width: "100%" });
        $('#Date').val(dateMiti.mitiFor());
        office.get(function (response) {
            $("#OfficeId").loadList({
                source: response.OfficeDetail,
                optionalLabel: localizer('-- All --')
            });
            if (response.length === 1) {
                $("#OfficeId option:eq(1)").attr("selected", "selected");
                $('#OfficeId').trigger('chosen:updated');
                $('#OfficeId').trigger('change');
            }
        });


        $('.form-total-employee-search').getReportData({
            beforeSend: function () {
                var date = $("#Date").val();
                var officeId = $("#OfficeId").val();
                //if (date === "" || officeId === "") {
                if (date === "") {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: `<h4>${localizer("Please select miti")}!</h4>`
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            url: rootPath + 'hrm/report/gettotalemployeeasperservicetypegenderreport',
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    let empBasicDetail = response[0].BasicDetail[0];
                    $("#logo").attr('src', getFinalfilePath(empBasicDetail.Logo));
                    $("#reportTitle").text(empBasicDetail.ReportTitle);
                    $("#reportSub1").text(empBasicDetail.ReportSub1);
                    $("#reportSub2").text(empBasicDetail.ReportSub2);
                    $("#reportSub3").text(empBasicDetail.ReportSub3);
                    $("#reportAdd").text(empBasicDetail.ReportAdd);
                    $("#office").text(empBasicDetail.Name);
                    $("#datetime").text(dateMiti.getMiti(empBasicDetail.Date));
                    $("#rptRecommender").text(empBasicDetail.RptRecommender);
                    $("#rptRecommenderPost").text(empBasicDetail.RptRecommenderPost);
                    $("#rptApprover").text(empBasicDetail.RptApprover);
                    $("#rptApproverPost").text(empBasicDetail.RptApproverPost);

                    let emplDetailsData = response[0].EmployeeDetials;
                    let empDetail = ``;
                    if (emplDetailsData === null) {
                        empDetail +=
                            `<tr>
                                <td center>${localizer('Record Not Found')}</td>
                            <tr>`;
                    }
                    else {
                        let serviceType = Enumerable.from(emplDetailsData).distinct(x => x.ServiceTypeId).toArray();
                        empDetail +=
                            `<tr>
                                <td rowspan="3">श्रेणी - पद</td>
                                <td colspan = "${serviceType.length * 3}">कर्मचारीको प्रकृति</td>
                                <td rowspan="3">कूल जम्मा</td>
                                <td rowspan="3">केफियत</td>
                            </tr>`;
                        empDetail +=
                            `<tr>`;
                        for (let asg = 0; serviceType[asg]; asg++) {
                            empDetail +=
                                `<td colspan="3">${serviceType[asg].ServiceTypeName}</td>`;
                            
                        }
                        empDetail +=
                            `</tr><tr>`;
                        for (let asg = 0; serviceType[asg]; asg++) {
                            empDetail +=
                                `<td>महिला</td>
                                <td>पुरुष</td>
                                <td>जम्मा</td>`;
                        }
                        empDetail +=
                            `</tr>`;
                        let levelType = Enumerable.from(emplDetailsData).distinct(x => x.LevelName).orderBy(x => x.LevelDO).toArray();
                        for (let asd = 0; levelType[asd]; asd++) {
                            let designationType = Enumerable.from(emplDetailsData).distinct(x => x.DesignationName).orderBy(x => x.DesignationDO).where(x => x.LevelId === levelType[asd].LevelId).toArray();
                            for (let asf = 0; designationType[asf]; asf++) {
                                let rowData = Enumerable.from(emplDetailsData).where(x => x.LevelId === levelType[asd].LevelId && x.DesignationId === designationType[asf].DesignationId);
                                empDetail +=
                                    `<tr>
                                        <td>${levelType[asd].LevelName + ' - ' + designationType[asf].DesignationName}</td>`; 
                                            for (let asg = 0; serviceType[asg]; asg++) {
                                                let eData = rowData.where(x => x.ServiceTypeId === serviceType[asg].ServiceTypeId);
                                                let fData = eData.where(x => x.Sex === "2");
                                                let mData = eData.where(x => x.Sex === "1");
                                                empDetail += `<td>${fData.count()}</td><td>${mData.count()}</td><td>${eData.count()}</td>`;
                                            }
                                empDetail += `<td>${rowData.count()}</td><td></td></tr>`;
                            }
                        }
                        let totalData = Enumerable.from(emplDetailsData);
                        empDetail += `<tr><td><b>जम्मा कार्यरत</b></td>`;
                        for (let asg = 0; serviceType[asg]; asg++) {
                            let eData = totalData.where(x => x.ServiceTypeId === serviceType[asg].ServiceTypeId);
                            let fData = eData.where(x => x.Sex === "2");
                            let mData = eData.where(x => x.Sex === "1");
                            empDetail += `<td>${fData.count()}</td><td>${mData.count()}</td><td>${eData.count()}</td>`;
                        }
                        empDetail += `<td>${totalData.count()}</td><td></td></tr>`;
                    }

                    $('[data-list="AttendanceDetail_List"]').html(empDetail);
                    hideLoader();
                })
            }

        })

    }

}
$(document).ready(function () {
    totEmpAsPerSerTyAndGen.init();
});