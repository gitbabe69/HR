var dataTransfer = {
    init: function () {
        $(document).on('click', '[data-nav="data-transfer"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="data-transfer"]');
            common.setTitle(localizer("Data Transfer Information"));
            dataTransfer.layout();
            
        });
    },
    layout: function () {
        let html = `<div class="row sub-module-container">
                        <div class="col-md-12">
                            <div class="card-body">
                                <form class="form-data-transfer">
                                    <div class="row">
                                        <div class="form-group col-md-3">
                                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Active Year")}" id="ActiveYear"></select>
                                        </div>
                                        <div class="form-group col-md-3">
                                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Transfer Year")}" id="TransferYear"></select>
                                        </div>
                                        <div class="form-group col-md-3" style="margin-top:22px">
                                            <button type="submit" id="submit" class="btn-sm btn btn-primary btn-ticket-report">${localizer("Transfered")}</button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                 `;
        common.setWorkspace(html);

        common.validateForm('.form-data-transfer');
        $(".chosen-select").chosen({ width: "100%" });        
        fiscalyear.get(function (response) {
            response = Enumerable.from(response).where(x => x.IsActive === true).toArray();
            let options = `<option value ="">${localizer("-- Select --")}</option>`;
            (response || []).forEach(x => {
                options += `<option value="${x.Id}" ${x.IsActive ? 'selected' : response.length === 1 ? 'selected' : ''} data-start='${x.Start}'>${x.Name}</option>`;
            });
            $("#ActiveYear").html(options).trigger("change");
            $('#ActiveYear').trigger('chosen:updated');
        });

        fiscalyear.get(function (response) {
            response = Enumerable.from(response).where(x => x.IsActive !== true).orderByDescending(x => x.CreatedDate).firstOrDefault();
            $("#TransferYear").loadList({
                source: response,
                optionalLabel: localizer('-- Select --')
            });
            $("#TransferYear option:eq(1)").attr("selected", "selected");
            $('#TransferYear').trigger('chosen:updated');
        });

        $('.form-data-transfer').getReportData({
            beforeSend: function () {
                var year = $("#ActiveYear").val();
                var date = $("#TransferYear").val();
                if (year === "" || date === "") {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: `<h4>${localizer("Please select active year and transfer year!")}</h4>`
                    });
                    return false;
                }
               // showLoader();
                return true;
            },
            url: rootPath + 'hrm/setup/datatransfer',
            onSuccess: function (response) {
                window.location.reload();
            }
        });
    }
};
$(document).ready(function () {
    dataTransfer.init();
});