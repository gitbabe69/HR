var bulkForgetEntry = {
    popup: null,
    data: [],
    disableAfter: null,
    init: function () {
        $(document).on('click', '[data-nav="bulk-forget-entry"]', function (e) {
            common.activateNav('[data-nav="bulk-forget-entry"]');
            common.setTitle(localizer("Bulk Forget Entry"));
            e.preventDefault();
            bulkForgetEntry.layout();
            
        });
    },

    layout: function () {
        let html =
            `<div class="row sub-module-container">
            <div class="col-md-12">
                <div class="card-body">
                    <form class="form-bulk-forget-entry">
                        <div class="row">                                                             
                                <div class="form-group col-md-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}*" id="OfficeId" name="OfficeId"></select>
                                </div>
                                <div class="form-group col-md-3">
                                    <select class="form-control form-control-sm chosen-select" data-label="${localizer("Employee")}*" id="EmployeeId" name="EmployeeId">
                                        <option value="">${localizer("-- Select office first --")}</option>
                                    </select>
                                </div>
                                <div class="form-group col-md-3">
                                    <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("From Miti")}" id="Date" />
                                </div>
                                <div class="form-group col-md-3">
                                    <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("To Miti")}" id="Date" />
                                </div>
                                <div class="form-group col-md-3" style="padding:22px">
                                    <button type="submit" id="submit" class="btn-sm btn btn-primary btn-ticket-report"><i class="fa fa-search"></i></button>
                                </div>
                        </div>
                    </form>
                    <div>
                        <table class="table table-sm table-hover table-striped table-bordered" data-list="bulkforgetentry_List">
                           
                        </table>
                            <div class="form-group form-footer float-right showSubmit">
                                <button type="submit" class="btn btn-primary float-right" id="btnSubmit">${localizer("Save")}</button>
                            </div>
                    </div>                                      
                </div>  
            </div>
        </div>
         `;
        common.setWorkspace(html);
        common.validateForm('.form-bulk-forget-entry');
        $(".chosen-select").chosen({ width: "100%" });

        $('#Date').val(dateMiti.mitiFor());
        $(".showSubmit").hide();

        office.get(function (response) {
            $("#OfficeId").loadList({
                source: response.OfficeDetail,
            });
            if (response.OfficeDetail.length === 1) {
                $("#OfficeId option:eq(1)").attr("selected", "selected");
            }
        });
       
        $('#Date, #OfficeId').on('change', function () {
            let nDateValue = $('#Date').val();
            let officeId = $('#OfficeId').val();

            if (!(nDateValue) || !(officeId)) {
                $('#EmployeeId').empty();
                $('#EmployeeId').append($('<option>', { value: '', text: localizer('-- Select office first --') }, '</option>'))
                $('#EmployeeId').trigger('chosen:updated');
                return false;
            }
            $.ajax({
                url: rootPath + "hrm/employee/LoadEmployeeDropdown",
                data: { nDateValue: nDateValue, officeId: officeId },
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

        $("#EmployeeId").on("change", function (e) {
            let selectedValue = $('#EmployeeId').find(":selected").val();
            //console.log(selectedValue);
        })
       
        $(".form-bulk-forget-entry").getReportData({          
            beforeSend: function () {
                let year = $('#Year').val();
                var officeId = $("#OfficeId").val();
                if (year === '' || officeId === '') {
                    $.alert({
                        type: 'red',
                        icon: 'fas fa-exclamation',
                        title: '',
                        content: `<h4>${localizer("Please select the year and office !")}</h4>`
                    });
                    return false;
                }
                showLoader();
                return true;
            },
            url: rootPath + 'hrm/forgetentryapplication/getbulkforgetentryapplication',
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    //console.log(response);
                    $('[data-list="bulkforgetentry_List"]').dxDataGrid({                       
                        
                        dataSource: response,
                        allowColumnResizing: true,
                        columnAutoWidth: true,
                        columnResizingMode: "widget",
                        showBorders: true,
                        showRowLines: true,
                        editing: {
                            mode: 'cell',
                            allowUpdating: true
                        },
                        paging: {
                            enabled: false
                        }
                    });
                    
                });
                $(".showSubmit").show();
                hideLoader();
            }
        });

    }
};
$(document).ready(function () {
    bulkForgetEntry.init();
});