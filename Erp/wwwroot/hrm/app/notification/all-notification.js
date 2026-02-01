var allNotify = {
    data1: [],
    emailData: [],
    startMiti: null,
    endMiti: null,
    AppReqManualMiti: false,
    globalSetting: null,
    init: function () {
        this.startMiti = dateMiti.getMiti(new Date());
        this.endMiti = dateMiti.getMiti(new Date());
        $(document).on('click', '[data-nav="allNotify"]', function (e) {
            e.preventDefault();
            common.setTitle(localizer("All Notification"));
            //common.activateNav('[data-nav="allNotify"]');
            allNotify.load();
        });
    },

    load: function () {
        allNotify.get(function (data) {
            allNotify.layout(data);
        })
    },

    get: function (onSuccess) {
        $.post(rootPath + 'hrm/home/getdetailnotification', { fromMiti: this.startMiti, toMiti: this.endMiti }, function (response) {
            common.parseResponse(response, function (response) {
                console.log("dd",response);
                if (common.isFunction(onSuccess)) {
                    onSuccess(response);
                }
            });
        });
    },

    layout: function (data) {
        let html =
            `<div class="sub-module-container">
                <div class="card">
                    <div class="card-body">
                        <div data-list="notification-list" style="height: 80vh;"></div>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
        $('[data-list=notification-list]').dxDataGrid({
            dataSource: data,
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
            scrolling: {
                mode: 'virtual',
            },
            showRowLines: true,
            showBorders: true,
            filterRow: {
                visible: true
            },
            stateStoring: {
            enabled: true,
            type: "localStorage",
            storageKey: "allnotification-list"
            },
            headerFilter: {
                allowSearch: true,
                searchTimeout: 1,
                visible: true
            },
            selection: {
                mode: 'multiple',
            },
            bindingOptions: {
                'selection.selectAllMode': 'selectAllMode',
                'selection.showCheckBoxesMode': 'showCheckBoxesMode',
            },
            onCellPrepared: function (e) {
                if (e.rowType === "data" & e.column.command === 'select' && e.data.NotificationStatus !== 1) {
                    e.cellElement.find('.dx-select-checkbox').dxCheckBox("instance").option("disabled", true);
                    e.cellElement.off();
                }
            },
            columns: [
                {
                    dataField: "OfficeName",
                    caption: localizer('Office'),
                    showInColumnChooser: true,
                    width: '100px'
                },
                {
                    dataField: "EmployeeName",
                    caption: localizer('Employee'),
                    showInColumnChooser: true,
                    width: '100px'
                },
                {
                    dataField: "TypeName",
                    caption: localizer('Type'),
                    showInColumnChooser: true,
                    width: '100px'
                },
                {
                    dataField: "NotificationStatus",
                    caption: localizer('Status'),
                    showInColumnChooser: true,
                    visible: false,
                    headerFilter: {
                        dataSource: [
                            {
                                text: localizer("Pending"),
                                value: 1
                            },
                            {
                                text: localizer("Accepted"),
                                value: 2
                            },
                            {
                                text: localizer("Rejected"),
                                value: 3
                            }
                        ]
                    },
                    cellTemplate: function (cellInfo, options) {
                        if (options.data.NotificationStatus === 1) {
                            $(cellInfo).append(`<span style = "color:#ffb822">${localizer('Pending')}</span>`);
                        }
                        if (options.data.NotificationStatus === 2) {
                            $(cellInfo).append(`<span style = "color:#4caf50">${localizer('Accepted')}</span>`);
                        }
                        if (options.data.NotificationStatus === 3) {
                            $(cellInfo).append(`<span style = "color:#dc3545">${localizer('Rejected')}</span>`);
                        }
                    }
                },
                {
                    dataField: "Title",
                    caption: localizer("Title"),
                    allowFiltering: false,
                    cellTemplate: function (c, o) {
                        let icon, badgeTxt, statusTxt, notifyFor;
                        if (o.data.LAId) {
                            icon = ` <i class="fa fa-2x fa-sign-out-alt nav-icon text-primary mr-1" ></i>`;
                            badgeTxt = `<span>${localizer('Leave Application')}</span>`;
                        }
                        if (o.data.VAId) {
                            icon = ` <i class="fa fa-2x fa-plane nav-icon text-warning mr-1" ></i>`;
                            badgeTxt = `<span>${localizer('Visit Application')}</span>`;
                        }
                        if (o.data.FEId) {
                            icon = ` <i class="fas fa-2x fa-user-clock nav-icon text-success mr-1" ></i>`;
                            badgeTxt = `<span>${localizer('Forget Entry Application')}</span>`;
                        }
                        if (o.data.FAId) {
                            icon = ` <i class="fas fa-2x fa-route nav-icon text-info mr-1" ></i>`;
                            badgeTxt = `<span>${localizer('Field Application')}</span>`;
                        }
                        //if (o.data.ForNotify == 1) {
                        //    icon = ` <i class="fas fa-2x fa-bell nav-icon text-secondary mr-1" ></i>`;
                        //    badgeTxt = `<span>${localizer('Application Status')}</span>`;
                        //}
                        if (o.data.NotificationStatus == 1)
                            statusTxt = `<span class="badge badge-pill badge-warning text-white" style="font-size: 13px">${localizer('Pending')}</span>`;
                        if (o.data.NotificationStatus == 2)
                            statusTxt = `<span class="badge badge-pill badge-success text-white" style="font-size: 13px">${localizer('Accepted')}</span>`;
                        if (o.data.NotificationStatus == 3)
                            statusTxt = `<span class="badge badge-pill badge-danger text-white" style="font-size: 13px">${localizer('Rejected')}</span>`;
                        if (o.data.ForRecommend == 1)
                            notifyFor = `<span class="badge badge-pill" style="font-size: 13px">${localizer('For Recommend')}<b>:</b></span>`;
                        if (o.data.ForApproved == 1)
                            notifyFor = `<span class="badge badge-pill" style="font-size: 13px">${localizer('For Approval')}<b>:</b></span>`;

                        //c.append(`<div class="card card-body div-cursor" ${o.data.ForNotify != 1 ? `onclick="allNotify.popup(${ o.data.Id })"`:``}>
                        //<span class="float-right">${o.data.ForNotify != 1 ? `${notifyFor}${statusTxt}` : `${statusTxt}`}</span>
                        //<p class="text-muted m-0">${o.data.ForNotify != 1 ? `${o.data.Title}` : `<b><u>${o.data.Title}</u> - <i>${o.data.Description}</i></b>`}</p>
                        c.append(`<div class="card card-body div-cursor" onclick="allNotify.popup(${o.data.Id})">
                                    <div class="ul-widget-app__browser-list-1 mb-4">
                                        ${icon}
                                        <span class="text-15">${badgeTxt}</span>
                                        <span class="text-mute text-11">&nbsp;${dateMiti.getMiti(o.data.NotificationDate)}&nbsp;&nbsp;${moment(o.data.NotificationDate).fromNow()}</span>
                                        <span class="float-right">${notifyFor}${statusTxt}</span>
                                    </div>
                                    <div class="notification-details flex-grow-1">
                                        <p class="text-muted m-0">${o.data.Title}</p>
                                    </div>
                                </div>`);
                    }
                }
            ],
            onToolbarPreparing: function (e) {
                e.toolbarOptions.items.unshift(
                    {
                        location: "after",
                        widget: "dxButton",
                        visible: false,
                        options: {
                            elementAttr: { id: 'SubmitButton' },
                            text: localizer("Notification Forward"),
                            width: 136,
                            onClick: function (e) {
                                data1 = $('[data-list=notification-list]').dxDataGrid("instance").getSelectedRowsData();
                                allNotify.popup1(data1);
                                }
                            }
                    },
                    {
                        location: 'before',
                        template() {
                            return $('<div style="margin-bottom: 15px;">')
                                .append(
                                    $(`<label>`).text(`${localizer("Start Miti")}`),
                            ).append(
                                $(`<input type="text" id="startMiti" value="${allNotify.startMiti}" />`).addClass('form-control form-control-sm mask-np-date').npdatepicker({ endDate: dateMiti.getMiti(new Date()) })
                                );
                        },
                    },
                    {
                        location: 'before',
                        template() {
                            return $('<div style="margin-bottom: 15px;">')
                            .append(
                                $(`<label>`).text(`${localizer("End Miti")}`),
                            ).append(
                                $(`<input type="text" id="endMiti" value="${allNotify.endMiti}" />`).addClass('form-control form-control-sm mask-np-date').npdatepicker({ endDate: dateMiti.getMiti(new Date()) })
                            );
                        },
                    },
                    {
                        location: "before",
                        widget: "dxButton",
                        options: {
                            elementAttr: { id: 'SearchButton' },
                            text: localizer("Search"),
                            width: 136,
                            onClick: function (e) {
                                allNotify.startMiti = $("#startMiti").val();
                                allNotify.endMiti = $("#endMiti").val();
                                allNotify.load();
                                //data1 = $('[data-list=notification-list]').dxDataGrid("instance").getSelectedRowsData();
                                //allNotify.popup1(data1);
                                }
                            }
                    } ,
                    {
                        locateInMenu: 'always',
                        text: localizer('Reset Layout'),
                        onClick: function () {
                            localStorage.removeItem("allnotification-list");
                            allNotify.startMiti = $("#startMiti").val();
                            allNotify.endMiti = $("#endMiti").val();
                            allNotify.load();
                        }
                    }
                );
            },
            onSelectionChanged(e) {

                var selectedRows = e.selectedRowKeys;
                var rowsToDeselect = [];
                $.each(selectedRows, function (i, v) {
                    if (v.NotificationStatus !== 1)
                        rowsToDeselect.push(v);
                })
                if (rowsToDeselect.length > 0)
                    e.component.deselectRows(rowsToDeselect);


                //if (e.selectedRowsData.length > 0) {
                if (rowsToDeselect.length === 0) {
                    $("#SubmitButton").dxButton("instance").option("visible", true);
                    $("#SubmitButton").parent().parent().removeClass('dx-state-invisible');
                } else {
                    $("#SubmitButton").dxButton("instance").option("visible", false);
                }
                //const data = e.selectedRowsData[0];

            },
            paging: {
                pageSize: 200
            },
            pager: {
                allowedPageSizes: [200, 400, 600],
                infoText: localizer('Page') + " {0} of {1} ({2} " + localizer('Notification') + ")",
                showInfo: true,
                showNavigationButtons: true,
                showPageSizeSelector: true,
                visible: true
            }
        });

    },

    popup: function (id) {
        $.post(rootPath + 'hrm/setting/getglobalsetting', function (response) {
            common.parseResponse(response, function (response) {
                allNotify.globalSetting = response[0];
                allNotify.AppReqManualMiti = response[0].IsApplicationRequestManualMiti


                $.post(rootPath + 'hrm/home/getdetailnotification', { nId: id }, function (response) {
                    common.parseResponse(response, function (response) {

                        if (response[0].NotificationStatus === 1) {
                            notify.count();
                            let icon, badgeTxt;
                            if (response[0].LAId) {
                                icon = ` <i class="fa fa-2x fa-sign-out-alt nav-icon text-primary m-2" ></i>`;
                                badgeTxt = `<span class="text-primary">${localizer('Leave Application')}</span>`;
                            }
                            if (response[0].VAId) {
                                icon = ` <i class="fa fa-2x fa-plane nav-icon text-warning m-2" ></i>`;
                                badgeTxt = `<span class="text-warning">${localizer('Visit Application')}</span>`;
                            }
                            if (response[0].FEId) {
                                icon = ` <i class="fas fa-2x fa-user-clock nav-icon text-success m-2" ></i>`;
                                badgeTxt = `<span class="text-success">${localizer('Forget Entry Application')}</span>`;
                            }
                            if (response[0].FAId) {
                                icon = ` <i class="fas fa-2x fa-route nav-icon text-info m-2" ></i>`;
                                badgeTxt = `<span class="text-success">${localizer('Field Application')}</span>`;
                            }

                            let _popConfirm = $.confirm({
                                closeIcon: true,
                                type: 'dark',
                                escapeKey: 'btnClose',
                                columnClass: 'col-md-6',
                                title: false,

                                content: function () {
                                    let html = ``;
                                    {
                                        html =
                                            `<div class="col-md-12">
                                    <div class="row col-md-12">
                                        <div class="col-md-2">${icon}</div>
                                        <div class="col-md-8">
                                            <span >${badgeTxt}</span><p>${dateMiti.getMiti(response[0].NotificationDate)}&nbsp;(${moment(response[0].NotificationDate).fromNow()})</p >
                                        </div>
                                    </div>
                                    <div class="ml-3 mb-3">
                                        <h5>${response[0].Title}</h5>
                                    </div>
                                    <div class="ml-3">
                                        <p>Purpose: ${response[0].Description}</p>
                                    </div>`;

                                        if (response[0].RecommendBy != '') {
                                            html += `<div class="ml-3">
                                                        <p>Recommend By: ${response[0].RecommendBy}</p>
                                                    </div>`;
                                        }

                                        if (response[0].LAAttachment !== null) {
                                            html += ` 
                                    <div class="ml-3">
                                        <a href="javascript:;" data-id= "${response[0].LAAttachment}" onclick="allNotify.download(this)" class="text-success mr-2"><i class="nav-icon fa fa-file-download"> ${localizer(" Download")}</i></a>
                                        <iframe id="iframe" style="display:none;"></iframe> 
                                    </div>`;
                                        }
                                        if (response[0].VAAttachment !== null) {
                                            html += ` 
                                    <div class="ml-3">
                                        <a href="javascript:;" data-id= "${response[0].VAAttachment}" onclick="allNotify.download(this)" class="text-success mr-2"><i class="nav-icon fa fa-file-download"> ${localizer(" Download")}</i></a>
                                        <iframe id="iframe" style="display:none;"></iframe> 
                                    </div>`;
                                        }
                                        if (response[0].FEAttachment !== null) {
                                            html += ` 
                                    <div class="ml-3">
                                        <a href="javascript:;" data-id= "${response[0].FEAttachment}" onclick="allNotify.download(this)" class="text-success mr-2"><i class="nav-icon fa fa-file-download"> ${localizer(" Download")}</i></a>
                                        <iframe id="iframe" style="display:none;"></iframe> 
                                    </div>`;
                                        }
                                        if (response[0].FAAttachment !== null) {
                                            html += ` 
                                    <div class="ml-3">
                                        <a href="javascript:;" data-id= "${response[0].FAAttachment}" onclick="allNotify.download(this)" class="text-success mr-2"><i class="nav-icon fa fa-file-download"> ${localizer(" Download")}</i></a>
                                        <iframe id="iframe" style="display:none;"></iframe> 
                                    </div>`;
                                        }

                                        html += ` </div>`;
                                    }
                                    return html;
                                },
                                buttons: {
                                    btnClose: {
                                        btnClass: 'btn-close-modal',
                                        text: localizer('Close'),
                                        isHidden: true
                                    },
                                    buttonA: {
                                        btnClass: 'btn-green',
                                        text: response[0].ForRecommend ? localizer('Forwarded') : localizer('Accepted'),
                                        keys: ['y'],
                                        action: function () {
                                            let _confirm = $.confirm({
                                                closeIcon: true,
                                                type: 'green',
                                                escapeKey: 'btnClose',
                                                columnClass: 'col-md-6',
                                                title: false,
                                                content: function () {
                                                    let html =
                                                        `<div class="row col-md-12">
                                                <div class="col-md-12">
                                                    <form class="form-notifyConfirm">
                                                        <input type="hidden" name="Id" id="Id" value="${response[0].Id}" data-val="true">
                                                        <input type="hidden" name="status" value="2" id="notificationStatus">
                                                        <div class="form-group">
                                                            <h6>${response[0].Title}</h6>
                                                        </div>
                                                        <div class="form-group customDiv"></div>
                                                        <div class="form-group">
                                                            <textarea class="form-control form-control-sm" data-label="${localizer('Reason')}" id="Remarks" name="Remarks" placeholder="${localizer('Optional')}"></textarea>
                                                        </div>`;
                                                    if (allNotify.AppReqManualMiti) {
                                                        html += `
                                                        <div class="form-group">
                                                            <input type="text" class="form-control form-control-sm mask-np-date miti" data-label="${localizer('Approved Date')}" id="ApprovedDate" name="ApprovedDate" value="${dateMiti.getMiti(new Date())}" />
                                                        </div>`;
                                                    }
                                                    html +=`
                                                        <div class="form-group form-footer float-right">
                                                            <button type="submit" class="btn btn-success btn-sm" data-style="expand-left">${localizer('Confirm')}</button>
                                                            <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer('Close')}</button>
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
                                                onOpenBefore: function () {
                                                    let frm = _confirm.$content.find('.form-notifyConfirm');
                                                    if (response[0].ForRecommend) {
                                                        let html = ``;
                                                        if (allNotify.globalSetting?.IsOfficeWiseRecommendApprovedApplicable) {
                                                            html += `
                                                            <div class="form-group mt-2" id="ShowAllApproverWrapper">
                                                                <div class="d-flex justify-content-end align-items-center">
                                                                    <label class="checkbox checkbox-success mb-0">
                                                                        <input type="checkbox" id="ShowAllApprover" data-label="${localizer(" All Approvers")}" /> <span class="checkmark"></span> ${localizer("All Approvers")}
                                                                    </label>
                                                                </div>
                                                            </div>`
                                                           ;
                                                        }
                                                        html += `
                                                        <label>${localizer('Approved By')}*</label><select class="form-control form-control-sm chosen-select" id="ApprovedBy" name="ApprovedBy" data-req="true"></select>`;

                                                        $('.customDiv').html(html);
                                                        $.ajax({
                                                            url: rootPath + "hrm/employee/getrecommenderapproverlist",
                                                            data: { allApprover: true },
                                                            success: function (response) {

                                                                common.parseResponse(response, function (data) {
                                                                    let currentOfficeId = permission.userOffice;
                                                                    let allApprovers = data[0].Approver;
                                                                    let officeWiseApprovers = allApprovers.filter(x => x.OfficeId == currentOfficeId);
                                                                    let isOfficeWise = allNotify.globalSetting?.IsOfficeWiseRecommendApprovedApplicable === true;
                                                                    let approverSource = isOfficeWise ? officeWiseApprovers : allApprovers;

                                                                    $("#ApprovedBy").loadList({
                                                                        source: approverSource,
                                                                        raEmployeeDD: true
                                                                    });

                                                                    $("#ShowAllApprover", frm).on("change", function () {
                                                                        let checked = $(this).is(":checked");
                                                                        $("#ApprovedBy", frm).loadList({
                                                                            source: checked ? allApprovers : officeWiseApprovers,
                                                                            raEmployeeDD: true
                                                                        });
                                                                    });

                                                                    if (data[0].Approver.length === 1) {
                                                                        $("#ApprovedBy option:eq(1)").attr("selected", "selected");
                                                                    }
                                                                });
                                                            }
                                                        });
                                                    }
                                                    if (response[0].ForApproved) {
                                                        if (response[0].RecRemarks) {
                                                            let html = `<label>शिफारिस गर्ने कैफियत: ${response[0].RecRemarks}</label>`;
                                                            $('.customDiv').html(html);
                                                        }
                                                    }
                                                    common.validateForm(frm);
                                                },
                                                onContentReady: function () {
                                                    let frm = _confirm.$content.find('.form-notifyConfirm');
                                                    $(".chosen-select").chosen({ width: "100%" });
                                                    common.validateForm(frm);
                                                    common.initNpDateMask();
                                                    frm.submitForm({
                                                        url: rootPath + 'hrm/home/saveapplicationrequest',
                                                        onSuccess: function () {
                                                            _confirm.close();
                                                            allNotify.load();
                                                            $.ajax({
                                                                url: rootPath + 'hrm/setup/sendemail',
                                                                data: {
                                                                    LAId: response[0].LAId,
                                                                    FEId: response[0].FEId,
                                                                    FAId: response[0].FAId,
                                                                    VAId: response[0].VAId,
                                                                    ForApproved: response[0].ForApproved,
                                                                    ForNotify: response[0].ForNotify,
                                                                    ForRecommend: response[0].ForRecommend,
                                                                    Id: response[0].Id,
                                                                    NotificationBy: response[0].NotificationBy,
                                                                    NotificationStatus: $("#notificationStatus").val(),
                                                                    NotificationTo: response[0].NotificationTo,
                                                                    Title: response[0].Title,
                                                                    Description: response[0].Description
                                                                },
                                                                onSuccess: function () {

                                                                }
                                                            });
                                                        }
                                                    })
                                                }
                                            });
                                        }
                                    },
                                    Reject: {
                                        btnClass: 'btn-red',
                                        text: localizer('Rejected'),
                                        keys: ['N'],
                                        action: function () {
                                            let _confirm = $.confirm({
                                                closeIcon: true,
                                                type: 'red',
                                                escapeKey: 'btnClose',
                                                columnClass: 'col-md-6',
                                                title: false,
                                                content: function () {
                                                    let html =
                                                        `<div class="row col-md-12">
                                                <div class="col-md-12">
                                                    <form class="form-notifyConfirm">
                                                        <input type="hidden" name="Id" id="Id" value="${response[0].Id}" data-val="true">
                                                        <input type="hidden" name="status" value="3" id="notificationStatus">
                                                        <div class="form-group">
                                                            <h5>${response[0].Title}</h5>
                                                        </div>
                                                        <div class="form-group">
                                                            <textarea class="form-control form-control-sm" data-label="${localizer('Reason')}" id="Remarks" name="Remarks" data-req="true"></textarea>
                                                        </div>
                                                        <div class="form-group form-footer float-right">
                                                            <button type="submit" class="btn btn-danger btn-sm" data-style="expand-left">${localizer('Confirm')}</button>
                                                            <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer('Close')}</button>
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
                                                    let frm = _confirm.$content.find('.form-notifyConfirm');
                                                    common.validateForm(frm);

                                                    frm.submitForm({
                                                        url: rootPath + 'hrm/home/saveapplicationrequest',
                                                        onSuccess: function () {
                                                            _confirm.close();
                                                            allNotify.load();
                                                            $.ajax({
                                                                url: rootPath + 'hrm/setup/sendemail',
                                                                data: {
                                                                    LAId: response[0].LAId,
                                                                    FEId: response[0].FEId,
                                                                    FAId: response[0].FAId,
                                                                    VAId: response[0].VAId,
                                                                    ForApproved: response[0].ForApproved,
                                                                    ForNotify: response[0].ForNotify,
                                                                    ForRecommend: response[0].ForRecommend,
                                                                    Id: response[0].Id,
                                                                    NotificationBy: response[0].NotificationBy,
                                                                    NotificationStatus: $("#notificationStatus").val(),
                                                                    NotificationTo: response[0].NotificationTo,
                                                                    Title: response[0].Title,
                                                                    Description: response[0].Description
                                                                },
                                                                onSuccess: function () {

                                                                }
                                                            });
                                                        }
                                                    });
                                                }
                                            });
                                        }
                                    }

                                },
                                onContentReady: function () {
                                    common.initNpDateMask();
                                }
                            });
                        }

                    });
                });
            })
        })
        //$.post(rootPath + 'hrm/home/getdetailnotification', { nId: id }, function (response) {
        //    common.parseResponse(response, function (response) {

        //        if (response[0].NotificationStatus === 1) {
        //            notify.count();
        //            let icon, badgeTxt;
        //            if (response[0].LAId) {
        //                icon = ` <i class="fa fa-2x fa-sign-out-alt nav-icon text-primary m-2" ></i>`;
        //                badgeTxt = `<span class="text-primary">${localizer('Leave Application')}</span>`;
        //            }
        //            if (response[0].VAId) {
        //                icon = ` <i class="fa fa-2x fa-plane nav-icon text-warning m-2" ></i>`;
        //                badgeTxt = `<span class="text-warning">${localizer('Visit Application')}</span>`;
        //            }
        //            if (response[0].FEId) {
        //                icon = ` <i class="fas fa-2x fa-user-clock nav-icon text-success m-2" ></i>`;
        //                badgeTxt = `<span class="text-success">${localizer('Forget Entry Application')}</span>`;
        //            }
        //            if (response[0].FAId) {
        //                icon = ` <i class="fas fa-2x fa-route nav-icon text-info m-2" ></i>`;
        //                badgeTxt = `<span class="text-success">${localizer('Field Application')}</span>`;
        //            }

        //            let _popConfirm = $.confirm({
        //                closeIcon: true,
        //                type: 'dark',
        //                escapeKey: 'btnClose',
        //                columnClass: 'col-md-6',
        //                title: false,

        //                content: function () {
        //                    let html = ``;
        //                    {
        //                        html =
        //                            `<div class="col-md-12">
        //                            <div class="row col-md-12">
        //                                <div class="col-md-2">${icon}</div>
        //                                <div class="col-md-8">
        //                                    <span >${badgeTxt}</span><p>${dateMiti.getMiti(response[0].NotificationDate)}&nbsp;(${moment(response[0].NotificationDate).fromNow()})</p >
        //                                </div>
        //                            </div>
        //                            <div class="ml-3 mb-3">
        //                                <h5>${response[0].Title}</h5>
        //                            </div>
        //                            <div class="ml-3">
        //                                <p>Purpose: ${response[0].Description}</p>
        //                            </div>`;
        //                        if (response[0].LAAttachment !== null) {
        //                            html += ` 
        //                            <div class="ml-3">
        //                                <a href="javascript:;" data-id= "${response[0].LAAttachment}" onclick="allNotify.download(this)" class="text-success mr-2"><i class="nav-icon fa fa-file-download"> ${localizer(" Download")}</i></a>
        //                                <iframe id="iframe" style="display:none;"></iframe> 
        //                            </div>`;
        //                        }
        //                        if (response[0].VAAttachment !== null) {
        //                            html += ` 
        //                            <div class="ml-3">
        //                                <a href="javascript:;" data-id= "${response[0].VAAttachment}" onclick="allNotify.download(this)" class="text-success mr-2"><i class="nav-icon fa fa-file-download"> ${localizer(" Download")}</i></a>
        //                                <iframe id="iframe" style="display:none;"></iframe> 
        //                            </div>`;
        //                        }
        //                        if (response[0].FEAttachment !== null) {
        //                            html += ` 
        //                            <div class="ml-3">
        //                                <a href="javascript:;" data-id= "${response[0].FEAttachment}" onclick="allNotify.download(this)" class="text-success mr-2"><i class="nav-icon fa fa-file-download"> ${localizer(" Download")}</i></a>
        //                                <iframe id="iframe" style="display:none;"></iframe> 
        //                            </div>`;
        //                        }
        //                        if (response[0].FAAttachment !== null) {
        //                            html += ` 
        //                            <div class="ml-3">
        //                                <a href="javascript:;" data-id= "${response[0].FAAttachment}" onclick="allNotify.download(this)" class="text-success mr-2"><i class="nav-icon fa fa-file-download"> ${localizer(" Download")}</i></a>
        //                                <iframe id="iframe" style="display:none;"></iframe> 
        //                            </div>`;
        //                        }
                                
        //                        html += ` </div>`;
        //                    }
        //                    return html;
        //                },
        //                buttons: {
        //                    btnClose: {
        //                        btnClass: 'btn-close-modal',
        //                        text: localizer('Close'),
        //                        isHidden: true
        //                    },
        //                    buttonA: {
        //                        btnClass: 'btn-green',
        //                        text: response[0].ForRecommend ? localizer('Forwarded') : localizer('Accepted'),
        //                        keys: ['y'],
        //                        action: function () {
        //                            let _confirm = $.confirm({
        //                                closeIcon: true,
        //                                type: 'green',
        //                                escapeKey: 'btnClose',
        //                                columnClass: 'col-md-6',
        //                                title: false,
        //                                content: function () {
        //                                    let html =
        //                                        `<div class="row col-md-12">
        //                                        <div class="col-md-12">
        //                                            <form class="form-notifyConfirm">
        //                                                <input type="hidden" name="Id" id="Id" value="${response[0].Id}" data-val="true">
        //                                                <input type="hidden" name="status" value="2" id="notificationStatus">
        //                                                <div class="form-group">
        //                                                    <h6>${response[0].Title}</h6>
        //                                                </div>
        //                                                <div class="form-group customDiv"></div>
        //                                                <div class="form-group">
        //                                                    <textarea class="form-control form-control-sm" data-label="${localizer('Reason')}" id="Remarks" name="Remarks" placeholder="${localizer('Optional')}"></textarea>
        //                                                </div>
        //                                                <div class="form-group">
        //                                                    <input type="text" class="form-control form-control-sm mask-np-date miti" data-label="${localizer('Approved Date')}" id="ApprovedDate" name="ApprovedDate" value="${dateMiti.getMiti(new Date())}" />
        //                                                </div>
        //                                                <div class="form-group form-footer float-right">
        //                                                    <button type="submit" class="btn btn-success btn-sm" data-style="expand-left">${localizer('Confirm')}</button>
        //                                                    <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer('Close')}</button>
        //                                                </div>
        //                                            </form>
        //                                        </div>
        //                                    </div>`;


        //                                    return html;
        //                                },
        //                                buttons: {
        //                                    btnClose: {
        //                                        btnClass: 'btn-close-modal',
        //                                        text: localizer('Close'),
        //                                        isHidden: true
        //                                    }
        //                                },
        //                                onOpenBefore: function () {
        //                                    let frm = _confirm.$content.find('.form-notifyConfirm');
        //                                    if (response[0].ForRecommend) {
        //                                        let html = `<label>${localizer('Approved By')}*</label><select class="form-control form-control-sm chosen-select" id="ApprovedBy" name="ApprovedBy" data-req="true"></select>`;
        //                                        $('.customDiv').html(html);
        //                                        $.ajax({
        //                                            url: rootPath + "hrm/employee/getrecommenderapproverlist",
        //                                            success: function (response) {

        //                                                common.parseResponse(response, function (data) {
        //                                                    $("#ApprovedBy").loadList({
        //                                                        source: data[0].Approver,
        //                                                        raEmployeeDD: true
        //                                                    });
        //                                                    if (data[0].Approver.length === 1) {
        //                                                        $("#ApprovedBy option:eq(1)").attr("selected", "selected");
        //                                                    }
        //                                                });
        //                                            }
        //                                        });
        //                                    }
        //                                    if (response[0].ForApproved) {
        //                                        if (response[0].RecRemarks) {
        //                                            let html = `<label>शिफारिस गर्ने कैफियत: ${response[0].RecRemarks}</label>`;
        //                                            $('.customDiv').html(html);
        //                                        }
        //                                    }
        //                                    common.validateForm(frm);
        //                                },
        //                                onContentReady: function () {
        //                                    let frm = _confirm.$content.find('.form-notifyConfirm');
        //                                    $(".chosen-select").chosen({ width: "100%" });
        //                                    common.validateForm(frm);
        //                                    common.initNpDateMask();
        //                                    frm.submitForm({
        //                                        url: rootPath + 'hrm/home/saveapplicationrequest',
        //                                        onSuccess: function () {
        //                                            _confirm.close();
        //                                            allNotify.load();
        //                                            $.ajax({
        //                                                url: rootPath + 'hrm/setup/sendemail',
        //                                                data: {
        //                                                    LAId: response[0].LAId,
        //                                                    FEId: response[0].FEId,
        //                                                    FAId: response[0].FAId,
        //                                                    VAId: response[0].VAId,
        //                                                    ForApproved: response[0].ForApproved,
        //                                                    ForNotify: response[0].ForNotify,
        //                                                    ForRecommend: response[0].ForRecommend,
        //                                                    Id: response[0].Id,
        //                                                    NotificationBy: response[0].NotificationBy,
        //                                                    NotificationStatus: $("#notificationStatus").val(),
        //                                                    NotificationTo: response[0].NotificationTo,
        //                                                    Title: response[0].Title,
        //                                                    Description: response[0].Description
        //                                                },
        //                                                onSuccess: function () {

        //                                                }
        //                                            });
        //                                        }
        //                                    })
        //                                }
        //                            });
        //                        }
        //                    },
        //                    Reject: {
        //                        btnClass: 'btn-red',
        //                        text: localizer('Rejected'),
        //                        keys: ['N'],
        //                        action: function () {
        //                            let _confirm = $.confirm({
        //                                closeIcon: true,
        //                                type: 'red',
        //                                escapeKey: 'btnClose',
        //                                columnClass: 'col-md-6',
        //                                title: false,
        //                                content: function () {
        //                                    let html =
        //                                        `<div class="row col-md-12">
        //                                        <div class="col-md-12">
        //                                            <form class="form-notifyConfirm">
        //                                                <input type="hidden" name="Id" id="Id" value="${response[0].Id}" data-val="true">
        //                                                <input type="hidden" name="status" value="3" id="notificationStatus">
        //                                                <div class="form-group">
        //                                                    <h5>${response[0].Title}</h5>
        //                                                </div>
        //                                                <div class="form-group">
        //                                                    <textarea class="form-control form-control-sm" data-label="${localizer('Reason')}" id="Remarks" name="Remarks" data-req="true"></textarea>
        //                                                </div>
        //                                                <div class="form-group form-footer float-right">
        //                                                    <button type="submit" class="btn btn-danger btn-sm" data-style="expand-left">${localizer('Confirm')}</button>
        //                                                    <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer('Close')}</button>
        //                                                </div>
        //                                            </form>
        //                                        </div>
        //                                    </div>`;
        //                                    return html;
        //                                },
        //                                buttons: {
        //                                    btnClose: {
        //                                        btnClass: 'btn-close-modal',
        //                                        text: localizer('Close'),
        //                                        isHidden: true
        //                                    }
        //                                },

        //                                onContentReady: function () {
        //                                    let frm = _confirm.$content.find('.form-notifyConfirm');
        //                                    common.validateForm(frm);

        //                                    frm.submitForm({
        //                                        url: rootPath + 'hrm/home/saveapplicationrequest',
        //                                        onSuccess: function () {
        //                                            _confirm.close();
        //                                            allNotify.load();
        //                                            $.ajax({
        //                                                url: rootPath + 'hrm/setup/sendemail',
        //                                                data: {
        //                                                    LAId: response[0].LAId,
        //                                                    FEId: response[0].FEId,
        //                                                    FAId: response[0].FAId,
        //                                                    VAId: response[0].VAId,
        //                                                    ForApproved: response[0].ForApproved,
        //                                                    ForNotify: response[0].ForNotify,
        //                                                    ForRecommend: response[0].ForRecommend,
        //                                                    Id: response[0].Id,
        //                                                    NotificationBy: response[0].NotificationBy,
        //                                                    NotificationStatus: $("#notificationStatus").val(),
        //                                                    NotificationTo: response[0].NotificationTo,
        //                                                    Title: response[0].Title,
        //                                                    Description: response[0].Description
        //                                                },
        //                                                onSuccess: function () {

        //                                                }
        //                                            });
        //                                        }
        //                                    });
        //                                }
        //                            });
        //                        }
        //                    }

        //                },
        //                onContentReady: function () {
        //                    common.initNpDateMask();
        //                }
        //            });
        //        }

        //    });
        //});
    },
    popup1: function (data1) {
        $.post(rootPath + 'hrm/setting/getglobalsetting', function (response) {
            common.parseResponse(response, function (response) {
                allNotify.AppReqManualMiti = response[0].IsApplicationRequestManualMiti

                let icon, badgeTxt;
                let html = ``;
                let html1 = ``;
                let html2 = ``;
                let ForRecommend;
                let ForApproved;
                for (var i = 0; i < data1.length; i++) {
                    if (data1[i].NotificationStatus === 1) {
                        notify.count();

                        if (data1[i].LAId) {
                            icon = ` <i class="fa fa-2x fa-sign-out-alt nav-icon text-primary m-2" ></i>`;
                            badgeTxt = `<span class="text-primary">${localizer('Leave Application')}</span>`;
                        }
                        if (data1[i].VAId) {
                            icon = ` <i class="fa fa-2x fa-plane nav-icon text-warning m-2" ></i>`;
                            badgeTxt = `<span class="text-warning">${localizer('Visit Application')}</span>`;
                        }
                        if (data1[i].FEId) {
                            icon = ` <i class="fas fa-2x fa-user-clock nav-icon text-success m-2" ></i>`;
                            badgeTxt = `<span class="text-success">${localizer('Forget Entry Application')}</span>`;
                        }
                        if (data1[i].FAId) {
                            icon = ` <i class="fas fa-2x fa-route nav-icon text-info m-2" ></i>`;
                            badgeTxt = `<span class="text-success">${localizer('Field Application')}</span>`;
                        }
                        data1[i].icon = icon;
                        data1[i].badgeTxt = badgeTxt;
                        ForRecommend = data1[0].ForRecommend;
                        emailData = data1[i];
                        html +=
                            `<div class="col-md-12">
                                    <div class="row col-md-12">
                                        <div class="col-md-2">${icon}</div>
                                        <div class="col-md-8">
                                            <span>${badgeTxt}</span><p>${dateMiti.getMiti(data1[i].NotificationDate)}&nbsp;(${moment(data1[i].NotificationDate).fromNow()})</p >
                                        </div>
                                    </div>
                                    <div class="ml-3 mb-3">
                                        <h5>${data1[i].Title}</h5>
                                    </div>
                                    <div class="ml-3">
                                        <p>Purpose: ${data1[i].Description}</p>
                                    </div>`;
                        if (data1[i].LAAttachment !== null) {
                            html += ` 
                                    <div class="ml-3">
                                        <a href="javascript:;" data-id= "${data1[i].LAAttachment}" onclick="allNotify.download(this)" class="text-success mr-2"><i class="nav-icon fa fa-file-download"> ${localizer(" Download")}</i></a>
                                        <iframe id="iframe" style="display:none;"></iframe> 
                                    </div>`;
                        }
                        if (data1[i].VAAttachment !== null) {
                            html += ` 
                                    <div class="ml-3">
                                        <a href="javascript:;" data-id= "${data1[i].VAAttachment}" onclick="allNotify.download(this)" class="text-success mr-2"><i class="nav-icon fa fa-file-download"> ${localizer(" Download")}</i></a>
                                        <iframe id="iframe" style="display:none;"></iframe> 
                                    </div>`;
                        }
                        if (data1[i].FEAttachment !== null) {
                            html += ` 
                                    <div class="ml-3">
                                        <a href="javascript:;" data-id= "${data1[i].FEAttachment}" onclick="allNotify.download(this)" class="text-success mr-2"><i class="nav-icon fa fa-file-download"> ${localizer(" Download")}</i></a>
                                        <iframe id="iframe" style="display:none;"></iframe> 
                                    </div>`;
                        }
                        if (data1[i].FAAttachment !== null) {
                            html += ` 
                                    <div class="ml-3">
                                        <a href="javascript:;" data-id= "${data1[i].FAAttachment}" onclick="allNotify.download(this)" class="text-success mr-2"><i class="nav-icon fa fa-file-download"> ${localizer(" Download")}</i></a>
                                        <iframe id="iframe" style="display:none;"></iframe> 
                                    </div>`;
                        }
                        html += ` </div> <hr/>`;

                        html1 += `<input type="hidden" name="Id" id="Id" value="${data1[i].Id}" data-val="true">
                            <input type="hidden" name="status" value="2" id="notificationStatus">
                            <div class="form-group">
                                <h6>${data1[i].Title}</h6>
                            </div>`;
                        html2 += `<input type="hidden" name="Id" id="Id" value="${data1[i].Id}" data-val="true">
                            <input type="hidden" name="status" value="3" id="notificationStatus">
                            <div class="form-group">
                                <h6>${data1[i].Title}</h6>
                            </div>`;

                    }
                }
                let _popConfirm = $.confirm({
                    closeIcon: true,
                    type: 'dark',
                    escapeKey: 'btnClose',
                    columnClass: 'col-md-6',
                    title: false,
                    content: function () {
                        return html;
                    },
                    buttons: {
                        btnClose: {
                            btnClass: 'btn-close-modal',
                            text: localizer('Close'),
                            isHidden: true
                        },
                        buttonA: {
                            btnClass: 'btn-green',
                            text: ForRecommend ? localizer('Forwarded') : localizer('Accepted'),
                            keys: ['y'],
                            action: function () {
                                let _confirm = $.confirm({
                                    closeIcon: true,
                                    type: 'green',
                                    escapeKey: 'btnClose',
                                    columnClass: 'col-md-6',
                                    title: false,
                                    content: function () {
                                        let html =
                                            `<div class="row col-md-12">
                                                <div class="col-md-12">
                                                    <form class="form-notifyConfirm">
                                                       ${html1}
                                                        <div class="form-group customDiv"></div>
                                                        <div class="form-group">
                                                            <textarea class="form-control form-control-sm" data-label="${localizer('Reason')}" id="Remarks" name="Remarks" placeholder="${localizer('Optional')}"></textarea>
                                                        </div>`;
                                        if (allNotify.AppReqManualMiti) {
                                            html+=`
                                                            <div class="form-group">
                                                                <input type="text" class="form-control form-control-sm mask-np-date miti" data-label="${localizer('Approved Date')}" id="ApprovedDate" name="ApprovedDate" value="${dateMiti.getMiti(new Date())}" />
                                                            </div>`;
                                        }
                                        html +=`
                                                        <div class="form-group form-footer float-right">
                                                            <button type="submit" class="btn btn-success btn-sm" data-style="expand-left">${localizer('Confirm')}</button>
                                                            <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer('Close')}</button>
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
                                    onOpenBefore: function () {
                                        let frm = _confirm.$content.find('.form-notifyConfirm');
                                        if (ForRecommend) {
                                            let html = `<label>${localizer('Approved By')}*</label><select class="form-control form-control-sm chosen-select" id="ApprovedBy" name="ApprovedBy" data-req="true"></select>`;
                                            $('.customDiv').html(html);
                                            $.ajax({
                                                url: rootPath + "hrm/employee/getrecommenderapproverlist",
                                                success: function (response) {

                                                    common.parseResponse(response, function (data) {
                                                        $("#ApprovedBy").loadList({
                                                            source: data[0].Approver,
                                                            raEmployeeDD: true
                                                        });
                                                        if (data[0].Approver.length === 1) {
                                                            $("#ApprovedBy option:eq(1)").attr("selected", "selected");
                                                        }
                                                    });
                                                }
                                            });
                                        }
                                        if (ForApproved) {
                                            if (response[0].RecRemarks) {
                                                let html = `<label>शिफारिस गर्ने कैफियत: ${response[0].RecRemarks}</label>`;
                                                $('.customDiv').html(html);
                                            }
                                        }
                                        common.validateForm(frm);
                                    },
                                    onContentReady: function () {
                                        let frm = _confirm.$content.find('.form-notifyConfirm');
                                        $(".chosen-select").chosen({ width: "100%" });
                                        common.validateForm(frm);
                                        common.initNpDateMask();
                                        frm.submitForm({
                                            url: rootPath + 'hrm/home/saveapplicationrequestmultiple',
                                            onSuccess: function () {
                                                _confirm.close();
                                                allNotify.load();
                                                $.ajax({
                                                    url: rootPath + 'hrm/setup/sendemailmultiple',
                                                    data: { DataMail: data1, NotificationStatus: $("#notificationStatus").val() },
                                                    type: 'post',
                                                    onSuccess: function () {

                                                    }
                                                });
                                            }
                                        })
                                    },
                                    onClose: function () {
                                        // before the modal is hidden.
                                        $('[data-list=notification-list]').dxDataGrid("instance").refresh();
                                    },
                                });
                            }
                        },
                        Reject: {
                            btnClass: 'btn-red',
                            text: localizer('Rejected'),
                            keys: ['N'],
                            action: function () {
                                let _confirm = $.confirm({
                                    closeIcon: true,
                                    type: 'red',
                                    escapeKey: 'btnClose',
                                    columnClass: 'col-md-6',
                                    title: false,
                                    content: function () {
                                        let html =
                                            `<div class="row col-md-12">
                                                <div class="col-md-12">                                                    
                                                    <form class="form-notifyConfirm">
                                                        ${html2}
                                                        <div class="form-group">
                                                            <textarea class="form-control form-control-sm" data-label="${localizer('Reason')}" id="Remarks" name="Remarks" data-req="true"></textarea>
                                                        </div>
                                                        <div class="form-group form-footer float-right">
                                                            <button type="submit" class="btn btn-danger btn-sm" data-style="expand-left">${localizer('Confirm')}</button>
                                                            <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer('Close')}</button>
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
                                        let frm = _confirm.$content.find('.form-notifyConfirm');
                                        common.validateForm(frm);

                                        frm.submitForm({
                                            url: rootPath + 'hrm/home/saveapplicationrequestmultiple',
                                            onSuccess: function () {
                                                _confirm.close();
                                                allNotify.load();
                                                $.ajax({
                                                    url: rootPath + 'hrm/setup/sendemailmultiple',
                                                    data: { DataMail: data1, NotificationStatus: $("#notificationStatus").val() },
                                                    type: 'post',
                                                    onSuccess: function () {

                                                    }
                                                });
                                            }
                                        });
                                    }
                                });
                            }
                        }

                    },
                    onClose: function () {
                        // before the modal is hidden.
                        $('[data-list=notification-list]').dxDataGrid("instance").refresh();
                    }
                });
            })
        })
        //let icon, badgeTxt;
        //let html = ``;
        //let html1 = ``;
        //let html2 = ``;
        //let ForRecommend;
        //let ForApproved;
        //for (var i = 0; i < data1.length; i++) {
        //    if (data1[i].NotificationStatus === 1) {
        //        notify.count();

        //        if (data1[i].LAId) {
        //            icon = ` <i class="fa fa-2x fa-sign-out-alt nav-icon text-primary m-2" ></i>`;
        //            badgeTxt = `<span class="text-primary">${localizer('Leave Application')}</span>`;
        //        }
        //        if (data1[i].VAId) {
        //            icon = ` <i class="fa fa-2x fa-plane nav-icon text-warning m-2" ></i>`;
        //            badgeTxt = `<span class="text-warning">${localizer('Visit Application')}</span>`;
        //        }
        //        if (data1[i].FEId) {
        //            icon = ` <i class="fas fa-2x fa-user-clock nav-icon text-success m-2" ></i>`;
        //            badgeTxt = `<span class="text-success">${localizer('Forget Entry Application')}</span>`;
        //        }
        //        if (data1[i].FAId) {
        //            icon = ` <i class="fas fa-2x fa-route nav-icon text-info m-2" ></i>`;
        //            badgeTxt = `<span class="text-success">${localizer('Field Application')}</span>`;
        //        }
        //        data1[i].icon = icon;
        //        data1[i].badgeTxt = badgeTxt;
        //        ForRecommend = data1[0].ForRecommend;
        //        emailData = data1[i];
        //        html +=
        //            `<div class="col-md-12">
        //                            <div class="row col-md-12">
        //                                <div class="col-md-2">${icon}</div>
        //                                <div class="col-md-8">
        //                                    <span>${badgeTxt}</span><p>${dateMiti.getMiti(data1[i].NotificationDate)}&nbsp;(${moment(data1[i].NotificationDate).fromNow()})</p >
        //                                </div>
        //                            </div>
        //                            <div class="ml-3 mb-3">
        //                                <h5>${data1[i].Title}</h5>
        //                            </div>
        //                            <div class="ml-3">
        //                                <p>Purpose: ${data1[i].Description}</p>
        //                            </div>`;
        //        if (data1[i].LAAttachment !== null) {
        //            html += ` 
        //                            <div class="ml-3">
        //                                <a href="javascript:;" data-id= "${data1[i].LAAttachment}" onclick="allNotify.download(this)" class="text-success mr-2"><i class="nav-icon fa fa-file-download"> ${localizer(" Download")}</i></a>
        //                                <iframe id="iframe" style="display:none;"></iframe> 
        //                            </div>`;
        //        }
        //        if (data1[i].VAAttachment !== null) {
        //            html += ` 
        //                            <div class="ml-3">
        //                                <a href="javascript:;" data-id= "${data1[i].VAAttachment}" onclick="allNotify.download(this)" class="text-success mr-2"><i class="nav-icon fa fa-file-download"> ${localizer(" Download")}</i></a>
        //                                <iframe id="iframe" style="display:none;"></iframe> 
        //                            </div>`;
        //        }
        //        if (data1[i].FEAttachment !== null) {
        //            html += ` 
        //                            <div class="ml-3">
        //                                <a href="javascript:;" data-id= "${data1[i].FEAttachment}" onclick="allNotify.download(this)" class="text-success mr-2"><i class="nav-icon fa fa-file-download"> ${localizer(" Download")}</i></a>
        //                                <iframe id="iframe" style="display:none;"></iframe> 
        //                            </div>`;
        //        }
        //        if (data1[i].FAAttachment !== null) {
        //            html += ` 
        //                            <div class="ml-3">
        //                                <a href="javascript:;" data-id= "${data1[i].FAAttachment}" onclick="allNotify.download(this)" class="text-success mr-2"><i class="nav-icon fa fa-file-download"> ${localizer(" Download")}</i></a>
        //                                <iframe id="iframe" style="display:none;"></iframe> 
        //                            </div>`;
        //        }
        //        html += ` </div> <hr/>`;

        //        html1 += `<input type="hidden" name="Id" id="Id" value="${data1[i].Id}" data-val="true">
        //                    <input type="hidden" name="status" value="2" id="notificationStatus">
        //                    <div class="form-group">
        //                        <h6>${data1[i].Title}</h6>
        //                    </div>`;
        //        html2 += `<input type="hidden" name="Id" id="Id" value="${data1[i].Id}" data-val="true">
        //                    <input type="hidden" name="status" value="3" id="notificationStatus">
        //                    <div class="form-group">
        //                        <h6>${data1[i].Title}</h6>
        //                    </div>`;

        //    }
        //}
        //let _popConfirm = $.confirm({
        //    closeIcon: true,
        //    type: 'dark',
        //    escapeKey: 'btnClose',
        //    columnClass: 'col-md-6',
        //    title: false,
        //    content: function () {
        //        return html;
        //    },
        //    buttons: {
        //        btnClose: {
        //            btnClass: 'btn-close-modal',
        //            text: localizer('Close'),
        //            isHidden: true
        //        },
        //        buttonA: {
        //            btnClass: 'btn-green',
        //            text: ForRecommend ? localizer('Forwarded') : localizer('Accepted'),
        //            keys: ['y'],
        //            action: function () {
        //                let _confirm = $.confirm({
        //                    closeIcon: true,
        //                    type: 'green',
        //                    escapeKey: 'btnClose',
        //                    columnClass: 'col-md-6',
        //                    title: false,
        //                    content: function () {
        //                        let html =
        //                            `<div class="row col-md-12">
        //                                        <div class="col-md-12">
        //                                            <form class="form-notifyConfirm">
        //                                               ${html1}
        //                                                <div class="form-group customDiv"></div>
        //                                                <div class="form-group">
        //                                                    <textarea class="form-control form-control-sm" data-label="${localizer('Reason')}" id="Remarks" name="Remarks" placeholder="${localizer('Optional')}"></textarea>
        //                                                </div>
        //                                                <div class="form-group">
        //                                                    <input type="text" class="form-control form-control-sm mask-np-date miti" data-label="${localizer('Approved Date')}" id="ApprovedDate" name="ApprovedDate" value="${dateMiti.getMiti(new Date())}" />
        //                                                </div>
        //                                                <div class="form-group form-footer float-right">
        //                                                    <button type="submit" class="btn btn-success btn-sm" data-style="expand-left">${localizer('Confirm')}</button>
        //                                                    <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer('Close')}</button>
        //                                                </div>
        //                                            </form>
        //                                        </div>
        //                                    </div>`;
        //                        return html;
        //                    },
        //                    buttons: {
        //                        btnClose: {
        //                            btnClass: 'btn-close-modal',
        //                            text: localizer('Close'),
        //                            isHidden: true
        //                        }
        //                    },
        //                    onOpenBefore: function () {
        //                        let frm = _confirm.$content.find('.form-notifyConfirm');
        //                        if (ForRecommend) {
        //                            let html = `<label>${localizer('Approved By')}*</label><select class="form-control form-control-sm chosen-select" id="ApprovedBy" name="ApprovedBy" data-req="true"></select>`;
        //                            $('.customDiv').html(html);
        //                            $.ajax({
        //                                url: rootPath + "hrm/employee/getrecommenderapproverlist",
        //                                success: function (response) {

        //                                    common.parseResponse(response, function (data) {
        //                                        $("#ApprovedBy").loadList({
        //                                            source: data[0].Approver,
        //                                            raEmployeeDD: true
        //                                        });
        //                                        if (data[0].Approver.length === 1) {
        //                                            $("#ApprovedBy option:eq(1)").attr("selected", "selected");
        //                                        }
        //                                    });
        //                                }
        //                            });
        //                        }
        //                        if (ForApproved) {
        //                            if (response[0].RecRemarks) {
        //                                let html = `<label>शिफारिस गर्ने कैफियत: ${response[0].RecRemarks}</label>`;
        //                                $('.customDiv').html(html);
        //                            }
        //                        }
        //                        common.validateForm(frm);
        //                    },
        //                    onContentReady: function () {
        //                        let frm = _confirm.$content.find('.form-notifyConfirm');
        //                        $(".chosen-select").chosen({ width: "100%" });
        //                        common.validateForm(frm);
        //                        common.initNpDateMask();
        //                        frm.submitForm({
        //                            url: rootPath + 'hrm/home/saveapplicationrequestmultiple',
        //                            onSuccess: function () {
        //                                _confirm.close();
        //                                allNotify.load();
        //                                $.ajax({
        //                                    url: rootPath + 'hrm/setup/sendemailmultiple',
        //                                    data: { DataMail: data1, NotificationStatus: $("#notificationStatus").val() },
        //                                    type: 'post',
        //                                    onSuccess: function () {

        //                                    }
        //                                });
        //                            }
        //                        })
        //                    },
        //                    onClose: function () {
        //                        // before the modal is hidden.
        //                        $('[data-list=notification-list]').dxDataGrid("instance").refresh();
        //                    },
        //                });
        //            }
        //        },
        //        Reject: {
        //            btnClass: 'btn-red',
        //            text: localizer('Rejected'),
        //            keys: ['N'],
        //            action: function () {
        //                let _confirm = $.confirm({
        //                    closeIcon: true,
        //                    type: 'red',
        //                    escapeKey: 'btnClose',
        //                    columnClass: 'col-md-6',
        //                    title: false,
        //                    content: function () {
        //                        let html =
        //                            `<div class="row col-md-12">
        //                                        <div class="col-md-12">                                                    
        //                                            <form class="form-notifyConfirm">
        //                                                ${html2}
        //                                                <div class="form-group">
        //                                                    <textarea class="form-control form-control-sm" data-label="${localizer('Reason')}" id="Remarks" name="Remarks" data-req="true"></textarea>
        //                                                </div>
        //                                                <div class="form-group form-footer float-right">
        //                                                    <button type="submit" class="btn btn-danger btn-sm" data-style="expand-left">${localizer('Confirm')}</button>
        //                                                    <button type="button" data-dismiss="modal" class="mr-1 btn btn-sm  btn-secondary">${localizer('Close')}</button>
        //                                                </div>
        //                                            </form>
        //                                        </div>
        //                                    </div>`;
        //                        return html;
        //                    },
        //                    buttons: {
        //                        btnClose: {
        //                            btnClass: 'btn-close-modal',
        //                            text: localizer('Close'),
        //                            isHidden: true
        //                        }
        //                    },

        //                    onContentReady: function () {
        //                        let frm = _confirm.$content.find('.form-notifyConfirm');
        //                        common.validateForm(frm);

        //                        frm.submitForm({
        //                            url: rootPath + 'hrm/home/saveapplicationrequestmultiple',
        //                            onSuccess: function () {
        //                                _confirm.close();
        //                                allNotify.load();
        //                                $.ajax({
        //                                    url: rootPath + 'hrm/setup/sendemailmultiple',
        //                                    data: { DataMail: data1, NotificationStatus: $("#notificationStatus").val() },
        //                                    type: 'post',
        //                                    onSuccess: function () {

        //                                    }
        //                                });
        //                            }
        //                        });
        //                    }
        //                });
        //            }
        //        }

        //    },
        //    onClose: function () {
        //        // before the modal is hidden.
        //        $('[data-list=notification-list]').dxDataGrid("instance").refresh();
        //    }
        //});

    },
    download: function (ctx) {
        var file = $(ctx).attr('data-id');
        let filePath = getFilePath(file);
        $(ctx).attr({ target: '_blank', href: filePath });
    }
}

$(document).ready(function () {
    allNotify.init();
});