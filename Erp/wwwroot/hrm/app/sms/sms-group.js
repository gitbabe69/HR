var smsGroup = {
    data: [],
    grid: null,
    init: function () {
        $(document).on('click', '[data-nav ="smsGroup"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav ="smsGroup"]');
            common.setTitle(localizer("SMS Group"));
            smsGroup.get(smsGroup.layout);
            
        });
    },

    get: function (onSuccess) {
        $.post(rootPath + 'hrm/setup/getsmsgroup', function (response) {
            common.parseResponse(response, function (response) {
                smsGroup.data = response;
                if (common.isFunction(onSuccess)) {
                    onSuccess(response);
                }
            });
        });
    },

    layout: function () {
        let html = `
                  <div class="row sub-module-container">
                    <div class="col-md-12">
                        <div class="card-body">
                            <div data-list="smsGroup-list"></div>
                        </div>
                    </div>
                </div>
                    `;
        common.setWorkspace(html);
        $('[data-list="smsGroup-list"]').dxDataGrid({
            dataSource: smsGroup.data,
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnAutoWidth: true,
            //groupPanel: {
            //    visible: true
            //},
            columnChooser: {
                enabled: true,
                mode: "select"
            },
            searchPanel: {
                visible: true,
                width: 300,
                placeholder: localizer("Search..."),
                highlightSearchText: true
            },
            headerFilter: {
                allowSearch: true,
                searchTimeout: 1,
                visible: true,
            },
            filterRow: {
                visible: true
            },
            stateStoring: {
                enabled: true,
                type: "localStorage",
                storageKey: "smsGroup-list"
            },
            showRowLines: true,
            showBorders: true,
            columns: [
                {
                    dataField: 'Name',
                    caption: localizer('Name'),
                    cellTemplate: function (cellInfo, options) {
                        $(cellInfo).append(`<a href="javascript:;" data-id="${options.data.Id}" onclick="smsGroup.edit(this)" class="text-primary mr-2">${options.data.Name}</a>`);
                    }
                },
                {
                    dataField: 'DisplayOrder',
                    caption: localizer('Display Order'),
                    alignment: 'left'
                },
                {
                    dataField: "Id",
                    caption: "Action",
                    allowFiltering: false,
                    allowGrouping: false,
                    allowSorting: false,
                    alignment: 'center',
                    width: "auto",
                    cellTemplate: function (cellInfo, options) {
                        $(cellInfo).append(`<a href="javascript:;" data-id="${options.value}"  data-name="${options.data.Name}" onclick="smsGroup.delete(this)" class="text-danger mr-2"><i class="nav-icon fas fa-times font-weight-bold"></i></a>`);
                    }
                }
            ],
            onToolbarPreparing: function (e) {

                e.toolbarOptions.items.unshift({
                    location: "after",
                    widget: "dxButton",
                    options: {
                        text: localizer("Add New"),
                        width: 136,
                        onClick: function (e) {
                            smsGroup.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("smsGroup-list");
                            smsGroup.layout();
                        }
                    });
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('SMS Group') + ")",
                showNavigationButtons: true,
                showPageSizeSelector: true,
                showInfo: true,
                visible: true
            }
        }).dxDataGrid('instance');
    },

    create: function (data) {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: data ? localizer("Edit SMS Group") : localizer("Create SMS Group"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-smsGroup">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Name")}" data-req="true" class="form-control" id="Name" />
                                    </div>
                                    <div class="form-group">
                                        <input type="number" data-label="${localizer("Display Order")}" data-req="true" class="form-control" id="DisplayOrder" />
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
            onContentReady: function () {
                let frm = _confirm.$content.find('.form-smsGroup');
                common.validateForm(frm);
                $("#Name", frm).focus();
                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                    }, 100)
                }

                //Calculating max display number and add one
                var DNo = {
                    DisplayOrder: smsGroup.data.length > 0 ? Enumerable.from(smsGroup.data).max("$.DisplayOrder") + 1 : 1
                }
                _confirm.$content.find('#DisplayOrder').val(DNo.DisplayOrder);

                frm.submitForm({
                    url: rootPath + 'hrm/setup/postsmsgroup',
                    onSuccess: function (response) {
                        _confirm.close();
                        smsGroup.get(smsGroup.layout);
                    }
                });
            }
        });
    },

    edit: function (ctx) {
        let data = common.find(smsGroup.data, $(ctx).attr('data-id'));
        smsGroup.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deletesmsgroup/' + $(ctx).attr('data-id'), $(ctx).attr('data-name'),
            function () {
                smsGroup.get(smsGroup.layout);
            });
    },

}
$(document).ready(function () {
    smsGroup.init();
});