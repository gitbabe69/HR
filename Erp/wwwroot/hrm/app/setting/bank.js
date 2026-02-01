var bank = {
    data: [],
    grid: null,

    init: function () {
        $(document).on('click', '[data-nav="bank"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="bank"]');
            common.setTitle(localizer("Bank"));
            bank.layout();
            bank.get(bank.print);
        });
    },

    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="bank-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },

    get: function (onSuccess) {
        $.get(rootPath + 'hrm/setup/getbank', function (response) {
            common.parseResponse(response, function (response) {
                bank.data = response;
                if (common.isFunction(onSuccess)) {
                    onSuccess(response);
                }
            });
        });
    },

    print: function () {
        bank.grid = $('[data-list="bank-list"]').dxDataGrid({
            dataSource: bank.data,
            filterRow: {
                visible: true
            },
            showRowLines: true,
            showBorders: true,
            columns: [{
                dataField: 'Name',
                caption: localizer('Name'),
                allowGrouping: false
            },
            {
                dataField: 'Id',
                caption: localizer('Action'),
                alignment: 'center',
                allowFiltering: false,
                allowGrouping: false,
                allowSorting: false,
                width: 'auto',
                cellTemplate: function (cellInfo, options) {
                    $("<a />")
                        .attr("href", "javascript:void(0)")
                        .attr("title", "edit bank details")
                        .append('<i class="nav-icon fas fa-pen font-weight-bold mr-2"></i>').on("click", function () {
                            bank.edit(options.data);
                        }).appendTo(cellInfo);
                    $("<a />")
                        .attr("href", "javascript:void(0)")
                        .attr("title", "delete this bank")
                        .append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                            bank.delete(options.data);
                        }).appendTo(cellInfo);
                }
            }],

            onToolbarPreparing: function (e) {

                e.toolbarOptions.items.unshift({
                    location: "after",
                    widget: "dxButton",
                    options: {
                        text: localizer("Add New"),
                        width: 136,
                        onClick: function (e) {
                            bank.create();
                        }
                    }
                });
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Office') + ")",
                showInfo: true,
                showNavigationButtons: true,
                showPageSizeSelector: true,
                visible: true
            }
        }).dxDataGrid('instance');
    },


    create: function (data) {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-7',
            title: data ? localizer("Edit Bank") : localizer("Create Bank"),
            content: function () {
                let html = `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-bank">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Name")}" data-req="true" class="form-control" id="Name" />
                                    </div>
                                    <div class="form-group form-footer  float-right">
                                        <button type="submit" class="btn btn-primary btn-sm" data-style="expand-left">${localizer("Save")}</button>
                                        <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer("Close")}</button>
                                    </div>
                                </form>
                            </div>
                        </div>`;
                return html;
            },

            buttons: {
                btnClose: {
                    btnClass: 'btn-close-modal',
                    text: localizer('Close'),
                    isHidden: true
                }
            },
            onContentReady: function () {
                let frm = _confirm.$content.find('.form-bank');
                common.validateForm(frm);
                $('#Name', frm).focus();
                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                    }, 100);
                }

                frm.submitForm({
                    url: rootPath + 'hrm/setup/postbank',
                    onSuccess: function (response) {
                        _confirm.close();
                        bank.layout();
                        bank.get(bank.print);
                    }
                });
            }
        });
    },

    edit: function (ctx) {
        let data = common.find(bank.data, ctx.Id);
        bank.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deletebank/' + ctx.Id, ctx.Name,
            function () {
                bank.layout();
                bank.get(bank.print);
            }
        );
    }
}

$(document).ready(function () {
    bank.init();
});