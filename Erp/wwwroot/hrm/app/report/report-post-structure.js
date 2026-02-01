var postStructure = {
    data: [],
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav="post-structure"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="post-structure"]');
            common.setTitle(localizer('Post And Vacancy Report'));
            postStructure.layout();
            $('#btnExcel').exportDataToExcel();
            $('#btnPrint').bindPrintElementEvent();
            
        });
    },
    layout: function () {
        showLoader();
        let html = `<div class="row sub-module-container">
                        <div class="col-md-12">
                            <div class="row">
                                <div class="form-group col-md-6" style="margin-top:22px">
                                    <button type="button" data-print-element="#divprint" data-report-title="${localizer("Post And Vacancy Report")}" class="btn-sm  btn btn-default" id="btnExcel"><i class="fa fa-file-export"></i> ${localizer("Export in excel")}</button>
                                    <button type="button" data-print-element="#divprint" data-report-title="${localizer("Post And Vacancy Report")}" class="btn-sm  btn btn-default" id="btnPrint"><i class="fa fa-print"></i> ${localizer("Print")}</button>
                                </div>
                            </div>
                            <div class="row">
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
                                                                    <h5>${localizer("Post And Vacancy Report")}</h5>
                                                                </td>
                                                            </tr>
                                                    </table>
                                                    <table class="table table-sm table-hover table-striped table-bordered">
                                                        <thead class="text-black theadlist">
                                                            <tr>
                                                                <th>${localizer("S.N.")}</th>
                                                                <th>${localizer("Designation")}</th>
                                                                <th>${localizer("Level")}</th>
                                                                <th>${localizer("Service")}</th>
                                                                <th>${localizer("Group")}</th>
                                                                <th>${localizer("Approved number of posts")}</th>
                                                                <th>${localizer("No. of employees employed")}</th>
                                                                <th>${localizer("Vacancy number")}</th>
                                                                <th>${localizer("Remarks")}</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody data-list="PostStructure_List">
                                                            <tr>
                                                                <td colspan="9" center>${localizer("Record Not Found")}</td>
                                                            </tr>
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>`;
        common.setWorkspace(html);

        $.ajax({
            url: rootPath + 'hrm/report/getpoststructure',
            method: 'post',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    let postStructureHtml = '';
                    let postStructureData = response[0].PostStructure;
                    let basicData = response[0].BasicDetail[0];
                    $("#logo").attr('src', getFinalfilePath(basicData.Logo));
                    $("#reportTitle").text(basicData.ReportTitle);
                    $("#reportSub1").text(basicData.ReportSub1);
                    $("#reportSub2").text(basicData.ReportSub2);
                    $("#reportSub3").text(basicData.ReportSub3);
                    if (!postStructureData || postStructureData === null) {
                        postStructureHtml =
                            `<tr>
                                <td colspan="9" center>${localizer('Record Not Found')}</td>
                            </tr>`;
                    }
                    else {
                        let totalNumberOfSeat = 0;
                        let totalTotalEmployee = 0;
                        let totalEmptyPost = 0;
                        for (let i = 0; postStructureData[i]; i++) {
                            let empty = postStructureData[i].NumberOfSeat - postStructureData[i].TotalEmployee
                            let emptyPost = empty < 0 ? 0 : empty;
                            totalNumberOfSeat += postStructureData[i].NumberOfSeat;
                            totalTotalEmployee += postStructureData[i].TotalEmployee;
                            totalEmptyPost += emptyPost;
                            postStructureHtml +=
                                `<tr>
                                <td>${(i + 1)}</td>
                                <td>${postStructureData[i].Designation}</td>
                                <td>${postStructureData[i].Level}</td>
                                <td>${parseString(postStructureData[i].DarbandiService)}</td>
                                <td>${parseString(postStructureData[i].DarbandiGroup)}</td>
                                <td>${postStructureData[i].NumberOfSeat}</td>
                                <td>${postStructureData[i].TotalEmployee}</td>
                                <td>${emptyPost}</td>
                                <td></td>
                              </tr>`;
                        }
                        postStructureHtml  +=
                            `<tr>
                                <td colspan="5" style="text-align:right;">${localizer('Total')}</td>
                                <td>${totalNumberOfSeat}</td>
                                <td>${totalTotalEmployee}</td>
                                <td>${totalEmptyPost}</td>
                                <td></td>
                            </tr>`;
                    }
                    
                    $('[data-list="PostStructure_List"]').html(postStructureHtml);
                    hideLoader();
                });
            }
        });
    }
};
$(document).ready(function () {
    postStructure.init();
});  