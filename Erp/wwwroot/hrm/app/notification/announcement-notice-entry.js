var announcementNoticeEntry = {
    data: [],
    init: function () {
        $(document).on('click', '[data-nav="announcementNotice-entry"]', function (e) {
            e.preventDefault();
            announcementNoticeEntry.create();
        });
    },
    create: function (data) {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: (data ? localizer("Edit Announcement/Notice Entry") : localizer("Create Announcement/Notice Entry")),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-AnnouncementNoticeEntry">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Office")}" id="OfficeId" name="OfficeId" multiple="multiple" data-req="true"></select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Employee")}" id="EmployeeId" name="EmployeeId" multiple="multiple" data-req="true"></select>
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Type")}" id="Type" name="Type" data-req="true">
                                            <option value="">${localizer("-- Select --")}</option>
                                            <option value="2">${localizer("Notice")}</option>
                                            <option value="3">${localizer("Announcement")}</option>
                                        </select>
                                    </div>
                                    <div class="form-group">
                                        <input type="text" class="form-control form-control-sm" data-val="true" data-label="${localizer("Title")}" Id="Title" name="Title" />
                                    </div>
                                    <div class="form-group">
                                        <textarea class="form-control form-control-sm" data-label="${localizer("Description")}" id="Description" name="Description"></textarea>
                                    </div>
                                    <div class="form-group form-footer  float-right">
                                        <button type="submit" class="btn btn-primary btn-sm" data-style="expand-left">${localizer("Save")}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer("Close")}</button>
                                    </div>
                                </form>
                            </div>
                        </div>`;
                }
                return html;
            },
            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onOpenBefore: function () {
                let frm = _confirm.$content.find('.form-AnnouncementNoticeEntry');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });
                $("#OfficeId", frm).focus();
                office.get(function (response) {
                    response.OfficeDetail.splice(0, 0, { Id: 0, Name: localizer("All") });
                    $("#OfficeId").loadList({
                        source: response.OfficeDetail,
                        optionalLabel: false,
                        afterLoad: function () {
                            response.OfficeDetail.splice(0, 1);
                        }
                    });
                    if (response.OfficeDetail.length === 1) {
                        $("#OfficeId option:eq(1)").attr("selected", "selected");
                        $('#OfficeId').trigger('chosen:updated');
                        $('#OfficeId').trigger('change');
                    }
                });

                $("#OfficeId").on("change", function (evt, params) {
                    var count = $("#OfficeId :selected").length;
                    if (params.selected && params.selected == 0) {
                        $(this).children('option').not(':selected').each(function () {
                            $(this).attr('disabled', 'disabled');
                        });
                    }
                    if (params.deselected && params.deselected == 0) {
                        $(this).children('option').each(function () {
                            $(this).removeAttr('disabled');
                        });
                    }
                    if (params.selected && params.selected != 0) {
                        $(this).children('option[value="0"]').attr('disabled', 'disabled');
                    }
                    if (params.deselected && params.deselected != 0 && count == 0) {
                        $(this).children('option[value="0"]').removeAttr('disabled');
                    }
                    $('#OfficeId').trigger('chosen:updated');
                    var officeId = $("#OfficeId").val();
                    employee.getemployeeaccmultipleoffice(function (response) {
                        response.splice(0, 0, { Id: 0, Name: localizer("All") });
                        _confirm.$content.find('#EmployeeId').loadList({
                            source: response,
                            optionalLabel: false,
                            afterLoad: function () {
                                response.splice(0, 1);
                            }
                        });

                    }, officeId);
                    $('#EmployeeId').trigger('chosen:updated');
                });

                $("#EmployeeId").on("change", function (evt, params) {
                    var count = $("#EmployeeId :selected").length;
                    if (params.selected && params.selected == 0) {
                        $(this).children('option').not(':selected').each(function () {
                            $(this).attr('disabled', 'disabled');
                        });
                    }
                    if (params.deselected && params.deselected == 0) {
                        $(this).children('option').each(function () {
                            $(this).removeAttr('disabled');
                        });
                    }
                    if (params.selected && params.selected != 0) {
                        $(this).children('option[value="0"]').attr('disabled', 'disabled');
                    }
                    if (params.deselected && params.deselected != 0 && count == 0) {
                        $(this).children('option[value="0"]').removeAttr('disabled');
                    }
                    $('#EmployeeId').trigger('chosen:updated');
                   
                });                 
            },
            onContentReady: function () {
                let frm = _confirm.$content.find('.form-AnnouncementNoticeEntry');
                $("#OfficeId", frm).focus();
                if (data) {
                    setTimeout(function () {
                        //console.log(data);
                        common.populateData(frm, data);
                        common.populateMultiSelect('#OfficeId', data ? data.OfficeId : null);
                        var selecteOffice = $("#OfficeId").val();
                        if (selecteOffice == 0) {
                            $("#OfficeId").children('option').not(':selected').each(function () {
                                $(this).attr('disabled', 'disabled');
                            });
                        }
                        else {
                            $("#OfficeId").children('option[value="0"]').attr('disabled', 'disabled');
                        }
                        $('#OfficeId').trigger('chosen:updated');
                        var officeId = $("#OfficeId").val();
                        employee.getemployeeaccmultipleoffice(function (response) {
                            response.splice(0, 0, { Id: 0, Name: localizer("All") });
                            _confirm.$content.find('#EmployeeId').loadList({
                                source: response,
                                optionalLabel: false,
                                afterLoad: function () {
                                    response.splice(0, 1);
                                }
                            });
                            common.populateMultiSelect("#EmployeeId", data ? data.EmployeeId : null);
                            var selectedEmployee = $("#EmployeeId").val();
                            if (selectedEmployee == 0) {
                                $("#EmployeeId").children('option').not(':selected').each(function () {
                                    $(this).attr('disabled', 'disabled');
                                });
                            }
                            else {
                                $("#EmployeeId").children('option[value="0"]').attr('disabled', 'disabled');
                            }
                            $('#EmployeeId').trigger('chosen:updated');
                        }, officeId);
                        //select and deselect the options
                        
                        $('#Type').trigger('chosen:updated');
                    }, 200);
                }    

                frm.submitForm({
                    url: rootPath + 'hrm/announcement/postannouncementandnoice',
                    onSuccess: function (response) {
                        common.validateResponse(response);
                        common.parseResponse(response, function (response) {
                            _confirm.close();
                            announcementNoticeList.layout();
                            announcementNoticeList.get(function () {
                                announcementNoticeList.print();
                            });
                        });
                    }
                });                
            }
        });
    },
};
$(document).ready(function () {
    announcementNoticeEntry.init();
});