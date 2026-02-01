var training = {
    data: [],
    init: function () {
        $(document).on('click', '[data-nav="training"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="training"]');
            common.setTitle(localizer("Training"));
            training.layout();
            training.get(training.print);
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <div data-list="training-list"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },
    get: function (onSuccess) {
        $.ajax({
            url: rootPath + 'hrm/setup/gettraining',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    training.data = response;
                    training.data.forEach(function (val) {
                        val.DateFrom = dateMiti.getMiti(val.DateFrom);
                        val.DateTo = dateMiti.getMiti(val.DateTo);
                    })
                    if (common.isFunction(onSuccess)) {
                        onSuccess(response);
                    }
                });
            }
        });
    },
    print: function () {
        training.grid = $('[data-list="training-list"]').dxDataGrid({
            dataSource: training.data,
            allowColumnReordering: true,
            allowColumnResizing: true,
            columnAutoWidth: true,           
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
                visible: true
            },
            filterRow: {
                visible: true
            },
            stateStoring: {
                enabled: true,
                type: "localStorage",
                storageKey: "training-list"
            },
            showRowLines: true,
            showBorders: true,            
            columns: [
                {
                    dataField: 'Name',
                    caption: localizer("Name"),
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append(options.data.Name).on("click", function () {
                            training.edit(options.data);
                        }).appendTo(cellInfo);                    }
                },
                {
                    dataField: 'Organizer',
                    caption: localizer('Organizer')
                },
                {
                    dataField: 'DateFrom',
                    caption: localizer('Date From'),
                    filterOperations: ["=", ">", "<"]
                },
                {
                    dataField: 'DateTo',
                    caption: localizer('Date To'),
                    filterOperations: ["=", ">", "<"]
                },
                {
                    dataField: 'Trainer',
                    caption: localizer('Trainer'),
                },
                {
                    dataField: 'Place',
                    caption: localizer('Place'),
                },
                {
                    dataField: 'DepartmentName',
                    caption: localizer('Department Name'),
                },
                {
                    dataField: "Id",
                    caption: localizer("Action"),
                    alignment: "center",
                    allowFiltering: false,
                    allowGrouping: false,
                    allowSorting: false,
                    width: "auto",
                    cellTemplate: function (cellInfo, options) {
                        $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold"></i>').on("click", function () {
                            training.delete(options.data);
                        }).appendTo(cellInfo);
                    }
                }
            ],
            onToolbarPreparing: function (e) {

                e.toolbarOptions.items.unshift({
                    location: "after",
                    widget: "dxButton",
                    visible: training.new,
                    options: {
                        text: localizer("Add New"),
                        width: 136,
                        onClick: function (e) {
                            training.create();
                        }
                    }
                },
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("training-list");
                            training.print();
                        }
                    }
                );
            },
            paging: {
                pageSize: 10
            },
            pager: {
                allowedPageSizes: [10, 20, 30],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Training') + ")",
                showInfo: true,
                showNatigationButtons: true,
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
            columnClass: 'col-md-6',
            title: data ? localizer("Edit Training") : localizer("Create Training"),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-training">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Name")}" data-req="true" class="form-control" id="Name" />
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Organizer")}" data-req="true" class="form-control" id="Organizer" />
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Date From")}" data-req="true" class="form-control form-control-sm mask-np-date" id="DateFrom" />
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Date To")}" data-req="true" class="form-control form-control-sm mask-np-date" id="DateTo" />
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Trainer")}" data-req="true" class="form-control" id="Trainer" />
                                    </div>
                                    <div class="form-group">
                                        <input type="text" data-label="${localizer("Place")}" data-req="true" class="form-control" id="Place" />
                                    </div>
                                    <div class="form-group">
                                        <select class="form-control form-control-sm chosen-select" data-label="${localizer("Department")}" id="DepartmentId" name="DepartmentId" data-req="true"></select>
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
                let frm = _confirm.$content.find('.form-training');
                common.validateForm(frm);

                $('#Name', frm).focus();               

                if (data) {
                    setTimeout(function () {
                        common.populateData(frm, data);
                        $('#DepartmentId').trigger('chosen:updated');
                    }, 100);
                }
                department.get(function (response) {
                    $("#DepartmentId", frm).loadList({
                        source: response
                    });
                    if (response.length === 1) {
                        $("#DepartmentId option:eq(1)").attr("selected", "selected");
                    }
                });
                    frm.submitForm({
                    url: rootPath + 'hrm/setup/posttraining',
                    onSuccess: function (response) {
                        _confirm.close();
                        training.layout();
                        training.get(training.print);
                    }
                });
            }
        });
    },
    edit: function (ctx) {
        let data = common.find(training.data, ctx.Id);
        training.create(data);
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/setup/deletetraining/' + ctx.Id, ctx.Name,
            function () {
                training.layout();
                training.get(training.print);
            });
    }
}
$(document).ready(function () {
    training.init();
});