var shiftdutyroster = {
    data: [],
    init: function () {
        $(document).on('click', '[data-nav="shift-dutyroster"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="shift-dutyroster"]');
            common.setTitle(localizer('Duty Roster Shift'));
            shiftdutyroster.layout();
            shiftdutyroster.create();
            shiftdutyroster.get(function () {
                shiftdutyroster.print();
            });
            
        });
    },

    layout: function () {
        let html = `
        <div class="row sub-module-container">
            <div class="col-md-5" data-area="entry">
                <form class="form-shiftdutyroster">
                    <div class="card card-fh">
                        <div class="card-header with-border"><h3 class="card-title"> ${localizer('Shift Entry')}</h3></div>
                        <div class="card-body">
                            <input type="hidden" name="Id" id="Id" value="">
                            <div class="form-group">
                                <label>${localizer('Name')}</label>
                                <input type="text" class="form-control form-control-rounded" data-val="true" data-req="true" name="Name" id="Name">
                            </div>
                            <div class="form-group">
                                <label>${localizer('Start Shift Time')}</label>
                                <input type="time" class="form-control form-control-rounded" data-val="true" data-req="true" name="Start" id="Start">
                            </div>
                            <div class="form-group">
                                <label>${localizer('End Shift Time')}</label>
                                <input type="time" class="form-control form-control-rounded" data-val="true" data-req="true" name="End" id="End">
                            </div>
                            <div class="form-group">
                                <label class="checkbox checkbox-success mt-4">
                                    <input type="checkbox" id="IsNight" name="IsNight" value="True"/>
                                    <span>${localizer("Night Shift")}?</span>
                                    <span class="checkmark"></span>
                                </label>
                            </div>
                            <div class="form-group">
                                <label>${localizer('Late In(min.)')}</label>
                                <input type="text" class="form-control form-control-rounded" data-val="true" data-req="true" name="LateIn" id="LateIn">
                            </div>
                            <div class="form-group">
                                <label>${localizer('Early Out(min.)')}</label>
                                <input type="text" class="form-control form-control-rounded" data-val="true" data-req="true" name="EarlyOut" id="EarlyOut">
                            </div>
                            <div class="form-group form-footer">
                                <button type = "submit" class="btn btn-primary pull-right btn-rounded ladda-button basic-ladda-button" data-style="expand-right">${localizer('Submit')}</button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
            <div class="col-md-7">
                <div class="card">
                    <div class="card-header"><h3 class="card-title">${localizer('Shift List')}</h3></div>
                    <div class="card-body" >
                        <div class="table-responsive" data-list="shift-dutyroster">
                    </div>
                </div>
            </div>
        </div>`
        common.setWorkspace(html);
    },

    create: function () {
        let frm = $('.form-shiftdutyroster');
        common.validateForm(frm);
        frm.submitForm({
            url: rootPath + 'hrm/setup/createdutyrostershift',
            method:'Post',
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    shiftdutyroster.layout();
                    shiftdutyroster.create();
                    shiftdutyroster.get(function () {
                        shiftdutyroster.print();
                    });
                    common.resetForm(frm);
                });
            }
        });
    },

    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/getdutyrostershift',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    shiftdutyroster.data = response;
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },

    print: function () {
        $('[data-list="shift-dutyroster"]').dxDataGrid({
            dataSource: shiftdutyroster.data,
            showRowLines: true,
            showBorders: true,
            columns: [
                {
                    dataField: "#",
                    caption: localizer('S.No.'),
                    width: "auto",
                    cellTemplate: function (c, o) {
                        c.append(o.rowIndex + 1);
                    }
                },
                {
                    dataField: "Name",
                    caption: localizer('Name'),
                    cellTemplate: function (c, o) {
                        $("<a />").attr("href", "javascript:void(0)").append(o.data.Name).on("click", function () {
                            shiftdutyroster.edit(o.data);
                        }).appendTo(c);
                    }
                },
                {
                    dataField: "Start",
                    caption: localizer('Start Shift Time'),
                    cellTemplate: function (c, o) {
                        c.append(moment(o.value, "HH:mm:ss").format("h:mm A"));
                    }
                },
                {
                    dataField: "End",
                    caption: localizer('End Shift Time'),
                    cellTemplate: function (c, o) {
                        c.append(moment(o.value, "HH:mm:ss").format("h:mm A"));
                    }
                },
                {
                    dataField: "IsNight",
                    caption: localizer('Night Shift')
                },
                {
                    dataField: "LateIn",
                    caption: localizer('Late In After Shift')
                },
                {
                    dataField: "EarlyOut",
                    caption: localizer('Early Out Before Shift')
                },
                {
                    caption: localizer('Action'),
                    width: "auto",
                    cellTemplate: function (c, o) {
                        $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                            shiftdutyroster.delete(o.data);
                        }).appendTo(c);
                        //c.append('<a href="javascript:;", data-id="' + o.data.Id + '", onclick="shiftdutyroster.delete(this)" class="text-danger mr-2 "><i class="nav-icon i-Close-Window font-weight-bold"></i></a>');
                    }
                }
            ]
        });
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deletedutyrostershift/' + ctx.Id, ctx.Name,
            function () {
                shiftdutyroster.layout();
                shiftdutyroster.create();
                shiftdutyroster.get(function () {
                    shiftdutyroster.print();
                });
            });
    },

    edit: function (ctx) {
        let data = common.find(shiftdutyroster.data, ctx.Id);
        let frm = $('.form-shiftdutyroster');
        common.populateData(frm, data);
    }
};
$(document).ready(function () {
    shiftdutyroster.init();
});