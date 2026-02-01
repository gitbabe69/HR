var leaveApplicationp = {
    data: [],
    popup: null,
    editFirstLoad: null,
    disableBefore: null,
    disableAfter: null,
    compAttachDocument: false,
    isDayLimit: false,
    limitDaysNo: 0,
    init: function () {
        $(document).on('click', '[data-nav="leave-application"]', function (e) {
            e.preventDefault();
            globalSetting.get(function (data) {
                leaveApplication.isDayLimit = data.IsApplicationReqtDayLimitApplicable;
                leaveApplication.compAttachDocument = data.IsApplicationReqtFileCompulsory;
                if (data.IsApplicationReqtDayLimitApplicable) {
                    generalSetting.get(function (data) {
                        leaveApplication.limitDaysNo = data.GeneralData[0].AppReqtDayLimit
                        leaveApplication.create();
                    });
                }
                else {
                    leaveApplication.create();
                }
            });
            editFirstLoad = false;

        });
    },
    create: function (data) {
        var _content = $.confirm({
            closeIcon: true,
            type: 'purple',
            columnClass: 'col-md-12',
            title: localizer("Leave Application"),
            content: function () {
                let html = ``;
                {
                    html += `<div class="col-md-12">
                                <div class="row">
                                    <div class="col-md-5">
                                        <form class='form-leave-application'>
                                            <div class="form-group">
                                                <div class="row">
                                                    <div class="col-md-6">
                                                        <input type="hidden" id="Id" name="Id" data-val="true"/>                                                     
                                                        <select class="form-control form-control-sm chosen-select" data-req="true" data-label="${localizer("Leave Type")}" id="LeaveType" name ="LeaveTypeId"></select>
                                                        </div>
                                                    <div class="col-md-6">
                                                        <input type="hidden" name="LeaveTypeName"  id="LeaveTypeName" class="form-control form-control-sm"/>
                                                    </div>
                                                 
                                                    <div class=col-md-6>
                                                         <input type="hidden" id="EmployeeId" name="EmployeeId" />
                                                    </div>
                                                </div>
                                            </div>
                                            <div class="form-group">
                                                <div class="row">
                                                    <div class="col-md-6">
                                                        <input type="text" class="form-control form-control-sm mask-np-date miti" data-req="true" data-label="${localizer("From Miti")}" id="FromMiti" name="DateFrom"/>
                                                    </div>
                                                    <div class="col-md-6">
                                                        <input type="text" class="form-control form-control-sm mask-np-date miti" data-req="true" data-label="${localizer("To Miti")}" id="ToMiti" name="DateTo"/>
                                                    </div>
                                                </div>
                                            </div>
                                            <div class="form-group">
                                                <div class ="row">
                                                    
                                                    <div class="col-md-6 IsHalfDayDiv">
                                                        <label _ngcontent-c26="" class="checkbox checkbox-success mt-4">
                                                            <input type="checkbox" data-label="Half Day" id="IsHalfDay" name="IsHalfDay" value="true"/>
                                                            <span _ngcontent-c26="">${localizer("Half Day")}</span><span _ngcontent-c26="" class="checkmark"></span>
                                                        </label>
                                                    </div>
                                                    <div class="col-md-6">
                                                        <select class="form-control-sm form-control chosen-select" data-label="${localizer("Recommended By")}" data-req="true" id="RecommendBy" name="RecommendBy"></select>
                                                    </div>
                                                     <div class="col-md-6 IsLeaveAppacceptByExec">
                                                        <label _ngcontent-c26="" class="checkbox checkbox-success mt-4">
                                                            <input type="checkbox" data-label="IsLeaveAppacceptByExec" id="IsLeaveAppacceptByExec" name="IsLeaveAppacceptByExec" value="true"/>
                                                            <span _ngcontent-c26="">${localizer("Leave Approvded By Executive")}</span><span _ngcontent-c26="" class="checkmark"></span>
                                                        </label>
                                                    </div>
                                                    
                                                </div>
                                            </div>
                                           <div class="form-group" id="approvalSection" style="display:none;">
                                                    <div class="row">
                                                    <div class="col-md-6">
                                                      <select class="form-control-sm form-control chosen-select" data-label="${localizer("Approved By")}" id="ApprovedBy"name="ApprovedBy" ></select>
                                                    </div>
                                                        <div class="col-md-6">
                                                             <input type="text" class="form-control form-control-sm mask-np-date" data-label="${localizer("Approved Date")}" id="ApprovedDate" name="ApprovedDate"  />
                                                        </div>
                                                    </div>
                                            </div> 
                                            <div class="form-group">
                                                <div class="row">
                                                    <div class="col-md-12">
                                                        <textarea class="form-control form-control-sm" data-label="${localizer("Purpose")}" id="Remarks" name="Remarks" data-req="true"></textarea>
                                                    </div>
                                                </div>
                                            </div>
                                        <div class="form-group">
                                                <div class="row">
                                                    <div class="col-md-6 ">
                                                        <label id="AttachDocument" for="AttachDoccument">${localizer("Attach Document")}</label>
                                                        <input type="file" data-req="true" id="File" name="Attachment" />
                                                    </div>
                                                </div>
                                            </div>
                                            <div class="form-group">
                                                <input type="hidden" name="Holidays" id="Holidays">
                                                <input type="hidden" name="Weekoffdays" id="Weekoffdays">
                                                <input type="hidden" name="SelectedDays" id="SelectedDays">
                                                <input type="hidden" name="RemainingDays" id="RemainingDays">
                                            </div>
                                            <div class="form-group footer mb-4 float-right">
                                                <button type="submit" class="btn btn-primary btn-sm">${localizer("Save")}</button>
                                                <button type="button" class="btn btn-seconodary btn-sm" data-dismiss="modal">${localizer("Close")}</button>
                                            </div>
                                        </form>
                                    </div>
                                    <div class="col-md-7">
                                        <div class="card">
                                            <div class="card-body">
                                                <div class="row">
                                                    <div class="col-md-3 text-primary text-bold">
                                                        <span class="text-primary" >${localizer("Opening Leave")}:- </span>
                                                        <label class="control-label text-primary" id="lblOpeningLeave">0</label>
                                                    </div>
                                                 
                                                    <div class="col-md-3 text-primary text-bold">
                                                        <span class="text-primary" >${localizer("Current Year Leave")}:- </span>
                                                        <label class="control-label text-primary" id="lblCurrentLeave">0</label>
                                                    </div>
                                                     <div class="col-md-3 text-primary text-bold">
                                                           <span class="text-primary" >${localizer("LastYear Absent")}:- </span>
                                                            <label class="control-label text-primary" id="lbllastYearAbsent">0</label>
                                                    </div>
                                                    <div class="col-md-3 text-warning text-bold">
                                                        <span class="font-bold">${localizer("Leave Taken")}:- </span>
                                                        <label class="control-label" id="lblLeaveTaken">0</label>
                                                    </div>
                                                    <div class="col-md-3 text-success text-bold  mt-2">
                                                        <span class="font-bold">${localizer("Remaining Leave")}:- </span>
                                                        <label class="control-label" id="lblRemainingLeave">0</label>
                                                    </div>
                                                    <div class="col-md-3 text-primary text-bold mt-2">
                                                        <span class="font-bold">${localizer("Selected Days")}:- </span>
                                                        <label class="control-label" id="lblSelectedDays">0</label>
                                                    </div>
                                                    <div class="col-md-3 text-primary text-bold mt-2">
                                                        <span class="font-bold">${localizer("Leave Days")}:- </span>
                                                        <label class="control-label" id="lblLeaveDays">0</label>
                                                    </div>
                                                    <div class="col-md-3 text-warning text-bold mt-2">
                                                        <span class="font-bold">${localizer("Weekoff Days")}:- </span>
                                                        <label class="control-label" id="lblWeekoffdays">0</label>
                                                    </div>
                                                    <div class="col-md-3 text-success text-bold mt-2">
                                                        <span class="font-bold">${localizer("Public Holidays")}:- </span>
                                                        <label class="control-label" id="lblHolidays">0</label>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div class="card">
                                            <div class="card-header">
                                                <h4 class="card-title">${localizer("Previous leaves")}</h4>
                                            </div>
                                            <div class="card-body">
                                                <div id='prevLeave'></div>
                                            </div>
                                        </div>
                                    </div>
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
                showLoader();
                let frm = _content.$content.find('.form-leave-application');
                common.validateForm(frm);
                $(".chosen-select").chosen({ width: "100%" });
                $(".downloadAttachment").hide();
                if (leaveApplication.compAttachDocument) {
                    $("#File").attr("required", "required");
                    $("#AttachDocument").text(`${localizer('Attach Document')}*`);
                }

                leaveType.get(function (response) {
                    $("#LeaveType", frm).loadList({
                        source: response[0].LeaveTypeDetail,
                    });
                    if (response[0].LeaveTypeDetail.length === 1) {
                        $("#LeaveType option:eq(1)").attr("selected", "selected");
                        $("#FromMiti").removeAttr("disabled", "disabled");
                        $("#ToMiti").removeAttr("disabled", "disabled");
                    }
                });
               
                // recommender loading and approver
                $.ajax({
                    url: rootPath + "hrm/employee/getrecommenderapproverlist",
                    success: function (response) {
                        common.parseResponse(response, function (data) {
                            $("#RecommendBy", frm).loadList({
                                source: data[0].Recommender,
                                raEmployeeDD: true
                            });
                            if (data[0].Recommender && data[0].Recommender.length === 1) {
                                $("#RecommendBy option:eq(1)").attr("selected", "selected");
                            }
                            $("#ApprovedBy", frm).loadList({
                                source: data[0].Approver,
                                raEmployeeDD: true
                            });
                            if (data[0].Approver && data[0].ApproverLength === 1) {
                                $("#ApprovedBy option:es(1)").attr("selected", "selected");
                            }
                        });
                    }
                });

                $("#LeaveType", frm).change(function () {
                    var leaveTypeName = $("#LeaveType option:selected").text();
                    $("#LeaveTypeName").val(leaveTypeName);
                });
            },
            onContentReady: function () {
                leaveApplication.popup = _content.$content;
                leaveApplication.getPrevious();
                $(".chosen-select").chosen({ width: "100%" });

                let frm = _content.$content.find('.form-leave-application');
                common.validateForm(frm);
                $.ajax({
                    url: rootPath + "hrm/leaveapplication/currentemployee",
                    type: "GET",
                    success: function (employeeId) {
                       $(frm).find("#EmployeeId").val(employeeId); 
                        
                    }
                });
                //$("#IsLeaveAppacceptByExec", frm).on("change", function () {
                //    if ($(this).is(":checked")) {
                //        $("#approvalSection").show();
                //        $("#ApprovedBy").attr("data-req", "true");
                //        $("#ApprovedDate").attr("data-req", "true");
                //    } else {
                //        $("#approvalSection").hide();
                //        $("#ApprovedBy").removeAttr("data-req");
                //        $("#ApprovedDate").removeAttr("data-req");
                //        $("#ApprovedBy").val("").trigger("chosen:updated");
                //        $("#ApprovedDate").val("");
                //    }
                //});

                $("#IsLeaveAppacceptByExec", frm).on("change", function () {
                    if ($(this).is(":checked")) {
                        $("#approvalSection", frm).show();
                        $("#ApprovedBy", frm).attr("data-req", "true").trigger("chosen:updated");
                        $("#ApprovedDate", frm).attr("data-req", "true");
                    } else {
                        $("#approvalSection", frm).hide();
                        $("#ApprovedBy", frm).removeAttr("data-req").val("").trigger("chosen:updated");
                        $("#ApprovedDate", frm).removeAttr("data-req").val("");
                    }
                    common.validateForm(frm);
                    if ($(frm).data('validator')) {
                        $(frm).validate().resetForm();
                        $(frm).valid();
                    }
                });


                $('.miti', frm).unbind('change').on('change', function () {
                    leaveApplication.onDateChange();
                });
                //$('.miti', frm).unbind('change').on('change').keydown(function (e) {

                //    if (e.which === 9) {
                //        alert("Hurray!!!");
                //        leaveApplication.onDateChange();
                //    }
                //});

                $("#FromMiti").attr("disabled", "disabled");
                $("#ToMiti").attr("disabled", "disabled");

                let dfDB = dashboard.actFyDB.split("-");
                leaveApplication.disableBefore = dfDB[0].trim() + '-' + dfDB[1].trim() + '-' + dfDB[2].trim();
                let dfDA = dashboard.actFyDA.split("-");
                leaveApplication.disableAfter = dfDA[0].trim() + '-' + dfDA[1].trim() + '-' + dfDA[2].trim();
                $("#FromMiti").attr('data-disable-before', leaveApplication.disableBefore);
                $("#FromMiti").attr('data-disable-after', leaveApplication.disableAfter);
                $("#ToMiti").attr('data-disable-before', leaveApplication.disableBefore);
                $("#ToMiti").attr('data-disable-after', leaveApplication.disableAfter);

                if (leaveApplication.isDayLimit === true && leaveApplication.limitDaysNo > 0) {
                    let td = new Date();
                    td.setDate(td.getDate() - leaveApplication.limitDaysNo);

                    let todayMiti = dateMiti.getMiti(td);
                    let tmDb = todayMiti.split("-");
                    leaveApplication.disableBefore = tmDb[0].trim() + '-' + tmDb[1].trim() + '-' + tmDb[2].trim();
                    $("#FromMiti").attr('data-disable-before', leaveApplication.disableBefore);
                    $("#ToMiti").attr('data-disable-before', leaveApplication.disableBefore);
                }

                common.initNpDateMask();

                $(".IsHalfDayDiv").hide();

                $("#LeaveType", frm).on("change", function () {
                    if ($("#LeaveType").val() > 0) {
                        leaveApplication.getBalanceLeave();
                    }
                });
                $("#IsHalfDay", frm).unbind('click').click(function () {
                    let fromMiti = $("#FromMiti").val();
                    if ($(this).is(":checked")) {
                        $("#ToMiti").val(fromMiti);
                        leaveApplication.onDateChange();
                    }
                });


                frm.submitForm({
                    beforeSend: function () {
                        var frommiti = $("#FromMiti").val();
                        var tomiti = $("#ToMiti").val();
                        if (frommiti > tomiti) {
                            $.alert({
                                type: 'red',
                                icon: 'fas fa-exclamation',
                                title: `${localizer("Error")}`,
                                content: `<h4>${localizer("Wrong/Invalid Dates")}</h4>`
                            });
                            return false;
                        }
                        return true;
                    },
                    url: rootPath + 'hrm/leaveapplication/postleaveapplication',
                    onSuccess: function (response) {
                        common.parseResponse(response, function (response) {
                            //console.log(response);

                            $.ajax({
                                url: rootPath + 'hrm/setup/sendemail',
                                data: { LAId: response[0].Id },
                                type: 'post',
                                onSuccess: function () {

                                }
                            });
                            leaveApplication.getPrevious();
                            _content.close();
                        });
                    }
                });
            },
        });
    },

    getBalanceLeave: function () {
        let leaveTypeId = $("#LeaveType").val();
        $("#lblOpeningLeave").text('');
        $("#lblCurrentLeave").text('');
        $("#lbllastYearAbsent").text('');
        $("#lblLeaveTaken").text('');
        $("#lblRemainingLeave").text('');

        $.ajax({
            url: rootPath + 'hrm/leaveapplication/loadleavebalance',
            data: { LeaveTypeId: leaveTypeId },
            success: function (response) {
                common.parseResponse(response, function (data) {
                    //console.log("response", data[0]);
                    let AssignedLeave = data[0].OpeningLeave + data[0].CurrentLeave;
                    let RemainingLeave = AssignedLeave - data[0].LeaveTaken - data[0].TotalAbsent;
                    $("#lblOpeningLeave").text(data[0].OpeningLeave);
                    $("#lbllastYearAbsent").text(data[0].TotalAbsent);
                    $("#lblCurrentLeave").text(data[0].CurrentLeave);
                    $("#lblLeaveTaken").text(data[0].LeaveTaken);
                    $("#lblRemainingLeave").text(RemainingLeave);

                    if (editFirstLoad === false) {
                        if (AssignedLeave === 0 || RemainingLeave === 0 || RemainingLeave < 0) {
                            $.alert({
                                type: 'red',
                                icon: 'fas fa-exclamation',
                                title: localizer('Not Enough!'),
                                content: AssignedLeave === 0 ? localizer('Total Leave count is Zero.') : localizer('Remaining Leave count is Zero.')
                            });
                            $("#FromMiti").attr("disabled", "disabled");
                            $("#ToMiti").attr("disabled", "disabled");
                            $("#FromMiti").val('');
                            $("#ToMiti").val('');
                        }
                        else {
                            $("#FromMiti").removeAttr("disabled", "disabled");
                            $("#ToMiti").removeAttr("disabled", "disabled");
                            $("#FromMiti").val('');
                            $("#ToMiti").val('');
                        }
                    }
                });
            }
        });

    },

    onDateChange: function () {
        let fromMiti = $("#FromMiti").val();
        let toMiti = $("#ToMiti").val();

        if (toMiti === "" && fromMiti !== "") {
            $(".IsHalfDayDiv").show();
        }

        if (toMiti !== fromMiti && toMiti !== "") {
            $("#IsHalfDay").prop("checked", false);
            $(".IsHalfDayDiv").hide();
        }


        if (fromMiti !== "" && toMiti !== "") {
            let _frommiti = fromMiti.replaceAll("-", "");
            let _toMiti = toMiti.replaceAll("-", "");
            if (_frommiti > _toMiti) {
                $.alert({
                    type: 'red',
                    icon: 'fas fa-exclamation',
                    title: `${localizer("Error")}`,
                    content: `<h4>${localizer("Wrong/Invalid Dates")}</h4>`
                });
                $("#FromMiti").val('');
                $("#ToMiti").val('');
            }
            else {
                leaveApplication.GetDateDifference();
                leaveApplication.DataExistInSelectedDate();
            }
        }
    },

    GetDateDifference: function () {
        let fromMiti = $("#FromMiti").val();
        let toMiti = $("#ToMiti").val();
        let leaveTypeId = $("#LeaveType").val();
        let isHalfDay = $("#IsHalfDay").prop("checked");

        let assignedLeave = +$("#lblOpeningLeave").text() + +$("#lblCurrentLeave").text();
        let remainingLeave = $("#lblRemainingLeave").text();
        let leaveTaken = $("#lblLeaveTaken").text();

        //common.initMitiMask();

        $.ajax({
            url: rootPath + 'hrm/leaveapplication/leaveappliedbyemployee',
            data: { nDateFrom: fromMiti, nDateTo: toMiti, LeaveTypeId: leaveTypeId, IsHalfDay: isHalfDay },
            success: function (response) {
                common.validateResponse(response);
                common.parseResponse(response, function (data) {
                    $("#lblHolidays").text(data[0].Holiday);
                    $("#lblWeekoffdays").text(data[0].Weekoffday);
                    $("#lblSelectedDays").text(data[0].Selectedday);
                    $("#lblLeaveDays").text(data[0].Leaveday);

                    $("#Holidays").val(data[0].Holiday);
                    $("#Weekoffdays").val(data[0].Weekoffday);
                    $("#SelectedDays").val(data[0].Selectedday);
                    $("#RemainingDays").val(remainingLeave);
                    if (editFirstLoad === false) {
                        if (remainingLeave < data[0].Leaveday || assignedLeave === leaveTaken) {
                            $.alert({
                                type: 'red',
                                icon: 'fas fa-exclamation',
                                title: '',
                                content: `<h4>${localizer('Employee does not have enough Leave of')} ` + data[0].Leaveday + ` ${localizer('day')}</h4>`
                            });
                            $("#ToMiti").val('');
                            $("#lblHolidays").text(0);
                            $("#lblWeekoffdays").text(0);
                            $("#lblSelectedDays").text(0);
                            $("#lblLeaveDays").text(0);
                            return false;
                        }
                    }
                });
            }
        });
        this.editFirstLoad = false;
    },

    DataExistInSelectedDate: function () {
        var fromMiti = $("#FromMiti").val();
        var toMiti = $("#ToMiti").val();
        var id = $("#Id").val();
        var employeeId = $("#EmployeeId").val();

        $.ajax({
            url: rootPath + 'hrm/employee/countemployeeleavevisitatt',
            data: { nFromDate: fromMiti, nToDate: toMiti, EmployeeId: employeeId, laId: id },
            success: function (response) {
                common.validateResponse(response);
                common.parseResponse(response, function (data) {
                    if (data[0].LeaveCount > 0) {
                        $.alert({
                            type: 'red',
                            icon: 'fas fa-exclamation',
                            title: '',
                            content: `<h4>${localizer('Selected date already taken in Leave Application')}</h4>`
                        });
                        leaveApplication.PutEmptyValue();
                    }
                    else if (data[0].VisitCount > 0) {
                        $.alert({
                            type: 'red',
                            icon: 'fas fa-exclamation',
                            title: '',
                            content: `<h4>${localizer('Selected date already include in Visit Application')}</h4>`
                        });
                        leaveApplication.PutEmptyValue();
                    }
                    //else if (data[0].AttendCount > 0) {
                    //    $.alert({
                    //        type: 'red',
                    //        icon: 'fas fa-exclamation',
                    //        title: '',
                    //        content: `<h4>${localizer('Already Present(Attendance) in selected date')}</h4>`
                    //    });
                    //    leaveApplication.PutEmptyValue();
                    //}
                    else if (data[0].LeaveInProcessCount > 0) {
                        $.alert({
                            type: 'red',
                            icon: 'fas fa-exclamation',
                            title: '',
                            content: `<h4>${localizer('Selected date already include in Leave Application for process')}</h4>`
                        });
                        leaveApplication.PutEmptyValue();
                    }
                    else if (data[0].VisitInProcessCount > 0) {
                        $.alert({
                            type: 'red',
                            icon: 'fas fa-exclamation',
                            title: '',
                            content: `<h4>${localizer('Selected date already include in Visit Application for process')}</h4>`
                        });
                        leaveApplication.PutEmptyValue();
                    }
                });
            }
        });
    },

    PutEmptyValue: function () {
        $("#FromMiti").val('');
        $("#ToMiti").val('');
        $("#lblHolidays").text(0);
        $("#lblWeekoffdays").text(0);
        $("#lblSelectedDays").text(0);
        $("#lblLeaveDays").text(0);
    },

    getPrevious: function () {
        $.ajax({
            url: rootPath + 'hrm/leaveapplication/getemployeeleaveapplication',
            success: function (response) {
                common.parseResponse(response, function (response) {
                    leaveApplication.data = response;
                    leaveApplication.data.forEach(function (val) {
                        val.DateFrom = dateMiti.getMiti(val.DateFrom);
                        val.DateTo = dateMiti.getMiti(val.DateTo);
                    });

                    leaveApplication.popup.find("#prevLeave").dxDataGrid({
                        dataSource: leaveApplication.data,
                        columnAutoWidth: true,
                        allowColumnResizing: true,
                        columnChooser: {
                            enabled: true,
                            mode: "select"
                        },
                        columns: [
                            {
                                dataField: "DisplayDocNo",
                                caption: localizer("Document No."),
                                visible: false,
                            },
                            {
                                dataField: 'LeaveTypeName',
                                caption: localizer('Leave Type'),
                                width: 'auto',
                                cellTemplate: function (cellInfo, options) {
                                    if (options.data.RecommendStatus === 1) {
                                        $("<a />").attr("href", "javascript:void(0)").append(options.data.LeaveTypeName).on("click", function () {
                                            leaveApplication.edit(options.data);
                                        }).appendTo(cellInfo);
                                        //$(cellInfo).append(`<a href="javascript:;" data-id="${options.data.Id}" onclick="leaveApplication.edit(this)" class="text-primary mr-2">${options.data.LeaveTypeName}</a>`)
                                    }
                                    else {
                                        $(cellInfo).append(`${options.data.LeaveTypeName}`);
                                    }
                                }
                            },
                            {
                                dataField: "DateFrom",
                                caption: localizer("Start Miti"),
                                width: 'auto'
                            },
                            {
                                dataField: "DateTo",
                                caption: localizer("End Miti"),
                                width: 'auto'
                            },
                            {
                                dataField: 'TotalDays',
                                caption: '#',
                                width: 'auto'
                            },
                            {
                                dataField: 'Remarks',
                                caption: localizer("Remarks"),
                                width: 'auto',
                                visible: false
                            },
                            {
                                dataField: "RecommendByName",
                                caption: localizer('Recommend By'),
                                width: 'auto',
                                visible: false
                            },
                            {
                                dataField: "RecommendStatus",
                                caption: localizer('Recommend Status'),
                                cellTemplate: function (cellInfo, options) {
                                    if (options.data.RecommendStatus === 1) {
                                        $(cellInfo).append(`<span class="text-warning">${localizer("Processing")}</span>`);
                                    }
                                    else if (options.data.RecommendStatus === 2) {
                                        $(cellInfo).append(`<span class="text-success">${localizer("Accepted")}</span>`);
                                    }
                                    else if (options.data.RecommendStatus === 3) {
                                        $(cellInfo).append(`<span class="text-danger">${localizer("Rejected")}</span>`);
                                    }
                                },
                                width: '80'
                            },
                            {
                                dataField: "ApprovedStatus",
                                caption: localizer('Approved Status'),
                                cellTemplate: function (cellInfo, options) {
                                    if (options.data.ApprovedStatus === 1) {
                                        $(cellInfo).append(`<span class="text-warning">${localizer("Processing")}</span>`);
                                    }
                                    else if (options.data.ApprovedStatus === 2) {
                                        $(cellInfo).append(`<span class="text-success">${localizer("Accepted")}</span>`);
                                    }
                                    else if (options.data.ApprovedStatus === 3) {
                                        $(cellInfo).append(`<span class="text-danger">${localizer("Rejected")}</span>`);
                                    }
                                },
                                width: '80'
                            },
                            {
                                dataField: "Id",
                                caption: localizer("Action"),
                                alignment: 'left',
                                width: 'auto',
                                cellTemplate: function (cellInfo, options) {
                                    if (options.data.RecommendStatus === 1) {
                                        $("<a />").attr("href", "javascript:void(0)").append('<i class="nav-icon fas fa-times font-weight-bold text-danger"></i>').on("click", function () {
                                            leaveApplication.delete(options.data);
                                        }).appendTo(cellInfo);
                                        //$(cellInfo).append(`<a href="javascript:;" data-id="${options.value}" onclick="leaveApplication.delete(this)" class="text-danger mr-2"><i class="nav-icon i-Close-Window font-weight-bold"></i></a>`);
                                    }
                                    else if (options.data.ApprovedStatus === 2) {
                                        if (options.data.IsLeaveAndVisitPrintApplicable === true) {
                                            $("<a />").attr("href", "javascript:void(0)").append('<i class="fas fa-print"></i>').on("click", function () {
                                                leaveApplication.print(options.data)
                                            }).appendTo(cellInfo);
                                        }
                                        else {
                                            $(cellInfo).append(`<i class="fas fa-check text-success"></i>&nbsp;&nbsp;&nbsp`);
                                        }
                                    }
                                    if (options.data.Attachment !== null) {
                                        $("<a />").attr("href", "javascript:void(0)").append('&nbsp;  <i class="fas fa-download"></i>').on("click", function () {
                                            leaveApplication.download(options.data);
                                        }).appendTo(cellInfo);
                                    }
                                }
                            }
                        ],
                        paging: {
                            pageSize: 8
                        },
                        pager: {
                            showInfo: true
                        },
                    });
                    hideLoader();
                });
            }
        });
    },

    printLeaveApplication: function () {
        $.ajax({
            url: rootPath + 'hrm/leaveapplication/printleaveapplication',
            onSuccess: function (response) {
                common.parseResponse(response, function (response) {
                    leaveApplication.printData = response;
                    leaveApplication.printData.forEach(function (val) {
                        val.DateFrom = dateMiti.getMiti(val.DateFrom);
                        val.DateTo = dateMiti.getMiti(val.DateTo);
                    });
                });
            }
        });
    },

    edit: function (ctx) {
        console.log(ctx);
        editFirstLoad = true;
        let data = common.find(leaveApplication.data, ctx.Id);
        let frm = $('.form-leave-application');
        common.populateData(frm, data);
        leaveApplication.getBalanceLeave();
        leaveApplication.GetDateDifference();
        if (data.IsHalfDay === true) {
            $(".IsHalfDayDiv").show();
        }
        else {
            $("#IsHalfDay").prop("checked", false);
            $(".IsHalfDayDiv").hide();
        }

        if (data.Attachment) {
            $(".AttachDocument").attr("data-id", data.Attachment);
            $(".downloadAttachment").show();
        }

        $("#FromMiti").removeAttr("disabled", "disabled");
        $("#ToMiti").removeAttr("disabled", "disabled");
        $('#LeaveType').trigger('chosen:updated');
        $('#RecommendBy').trigger('chosen:updated');
      
        function loadApproverDropdown(selectedId) {
            $.ajax({
                url: rootPath + "hrm/employee/getrecommenderapproverlist",
                success: function (response) {
                    common.parseResponse(response, function (respData) {
                        $("#ApprovedBy", frm).loadList({
                            source: respData[0].Approver,
                            raEmployeeDD: true
                        });
                        if (selectedId) {
                            $("#ApprovedBy").val(selectedId).trigger("chosen:updated");
                        } else {
                            $("#ApprovedBy").val("").trigger("chosen:updated");
                        }
                    });
                }
            });
        }
        if (data.IsLeaveAppacceptByExec) {
            $("#IsLeaveAppacceptByExec").prop("checked", true);
            $("#approvalSection").show();
            $("#ApprovedBy, #ApprovedDate").attr("data-req", "true");
            $("#ApprovedDate").val(data.ApprovedDate);

            loadApproverDropdown(data.ApprovedBy); 
        } else {
            $("#IsLeaveAppacceptByExec").prop("checked", false);
            $("#approvalSection").hide();
            $("#ApprovedBy, #ApprovedDate").removeAttr("data-req").val("").trigger("chosen:updated");
        }
        $("#IsLeaveAppacceptByExec").off("change").on("change", function () {
            if ($(this).is(":checked")) {
                $("#approvalSection").show();
                $("#ApprovedBy, #ApprovedDate").attr("data-req", "true");
                loadApproverDropdown(); 
            } else {
                $("#approvalSection").hide();
                $("#ApprovedBy, #ApprovedDate").removeAttr("data-req").val("").trigger("chosen:updated");
            }
        });
      
    },

    delete: function (ctx) {
        common.deleteData(rootPath + 'hrm/leaveapplication/deleteleaveapplication/' + ctx.Id, ctx.LeaveTypeName,
            function () {
                //leaveApplication.resetForm();
                //common.resetForm(".form-leave-application");
                leaveApplication.getPrevious();
            });
    },

    print: function (ctx) {
        //console.log(ctx);
        //console.log("here");
        $.ajax({
            url: rootPath + 'hrm/leaveapplication/getprintleave',
            data: { LaId: ctx.Id, DateFrom: ctx.DateFrom, DateTo: ctx.DateTo, EmployeeId: ctx.EmployeeId, LeaveTypeId: ctx.LeaveTypeId, OfficeId: ctx.OfficeId },
            success: function (response) {
                common.parseResponse(response, function (response) {
                    let printDatas = response[0];
                    let leaveDetail = response[0].LeaveDetail[0];
                    printDatas.DateFrom = dateMiti.getMiti(printDatas.DateFrom);
                    printDatas.DateTo = dateMiti.getMiti(printDatas.DateTo);
                    let remainingDays = leaveDetail.Total - leaveDetail.LeaveTaken;
                    let currentRemainingdays = leaveDetail.Total - leaveDetail.LeaveTaken - printDatas.CurrentLeaveTaken;
                    let html = ``;
                    html += `<div class="page-header" style="text-align: center;font-family: kalimati">
                                <div class="header" style="text-align:center;top:0;left:0;bottom: 0;width: 100%;">
                                    <div style="display:flex; justify-content:space-between;">
                                        <div style="position: absolute;"><img src="/common/images/gov-logo.jpg" height="120"></div>
                                        <div style="flex-grow: 5;">
                                            <p style="margin-left:0; margin-bottom: 0; margin-right: 0; padding:0;color:#FF0000;font-size:20px">अनुसूचि-१३</p>
                                            <p style="margin-top:-8px; margin-left:0; margin-bottom: 0; margin-right: 0; padding:0;color:#FF0000;font-size:20px">(नियम६४ को उपनियम (१) संग सम्बन्धित)</p>
                                            <h2 style="margin-top:-8px; padding:0;font-size:30px">${printDatas.OfficeTitle}</h2>
                                            <h3 style="margin-top:-35px; margin-left:0; margin-bottom: 0; margin-right: 0; padding:0;font-size:20px">${printDatas.OfficeSubtitle1 == null ? '' : printDatas.OfficeSubtitle1}</h3>
                                            <h3 style="margin-top:-8px; margin-left:0; margin-bottom: 0; margin-right: 0; padding:0;font-size:20px">${printDatas.OfficeSubtitle2 == null ? '' : printDatas.OfficeSubtitle2}</h3>
                                            <h2 style="margin-top:-10px; margin-left:0; margin-bottom: 0; margin-right: 0; padding:0;font-size:30px"> विदा मागको निवेदन</h2>
                                         </div>
                                    </div>
                                    <table class="table table-bordered table-condensed" style="border: 1px solid #000;border-collapse: collapse; width:100%">
                                        <thead style="border: 1px solid #000;">
                                            <tr style="text-align:center;border: 1px solid #000;">
                                                <td colspan="4">कर्मचारीले प्रयोग गर्ने</td>
                                            </tr>
                                            <tr style="text-align:left;border: 1px solid #000;">
                                                <td colspan="2" style="border: 1px solid #000;">नाम : ${printDatas.EmployeeName}</td>
                                                <td colspan="2" style="border: 1px solid #000;"> कर्मचारी संकेत न : ${printDatas.EmployeeNo == null ? '' : printDatas.EmployeeNo}</td>
                                            </tr>
                                            <tr style="text-align:left;border: 1px solid #000;">
                                                <td colspan="2" style="border: 1px solid #000;">पद : ${printDatas.DesignationName}</td>
                                                <td colspan="2" style="border: 1px solid #000;">कार्यालय : ${printDatas.OfficeName}</td>
                                            </tr>
                                        </thead>

                                        <tbody style="border: 1px solid #000;">
                                            <tr style="text-align:center;border: 1px solid #000;">
                                                <td colspan="4" style="border: 1px solid #000;">कर्मचारीले प्रयोग गर्ने</td>
                                            </tr>
                                            <tr style="text-align:left;border: 1px solid #000;">
                                                <td style="border: 1px solid #000;">चिन्ह लगाउने</td>
                                                <td style="border: 1px solid #000;">मगेको बिदको किसिम</td>
                                                <td style="border: 1px solid #000;">विदाको अवधि</td>
                                                <td style="border: 1px solid #000;">कारण</td>
                                            </tr>
                                            <tr style="text-align:left;border: 1px solid #000;">
                                                <td style="border: 1px solid #000;"></td>
                                                <td style="border: 1px solid #000;">${leaveDetail.LeavetypeName}</td>
                                                <td style="border: 1px solid #000;">${printDatas.CurrentLeaveTaken}</td>
                                                <td rowspan="2" style="border: 1px solid #000;">
                                                    <br />कर्मचारीको सही.......................<br /><br />
                                                    मिती : <br />
                                                </td>
                                            </tr>
                                            <tr>
                                                <td colspan="3" style="border: 1px solid #000;">विदाको मिती ${printDatas.DateFrom} देखी ${printDatas.DateTo} सम्म</td>
                                            </tr>
                                        </tbody>
                                    </table><br />
                                    <table class="table table-bordered table-condensed" style="border: 1px solid #000;border-collapse: collapse;width:100%">

                                        <tbody>
                                            <tr style="text-align:center" style="border: 1px solid #000;">
                                                <td colspan="4" style="border: 1px solid #000;">कर्मचारी प्रशासन शाखाले प्रयोग गर्ने</td>
                                            </tr>
                                            <tr style="text-align:left ;border: 1px solid #000;">
                                                <td style="border: 1px solid #000;">विदाको किसिम</td>
                                                <td style="border: 1px solid #000;">अघिको बाकी  </td>
                                                <td style="border: 1px solid #000;">हालमागेको </td>
                                                <td style="border: 1px solid #000;">अब रहनआउने</td>
                                            </tr>
                                            <tr style="text-align:left;border: 1px solid #000;">
                                                <td style="border: 1px solid #000;">${leaveDetail.LeavetypeName}</td>
                                                <td style="border: 1px solid #000;">${remainingDays}</td>
                                                <td style="border: 1px solid #000;">${printDatas.CurrentLeaveTaken}</td>
                                                <td style="border: 1px solid #000;">${currentRemainingdays}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                    <div style="display:flex; justify-content:space-between;">
                                                    <div style="text-align:center;flex-grow: 5;">
                                                        <p style="margin-left:0; margin-bottom: 0; margin-right: 0; padding:0;text-align:left">
                                                            ............................<br />
                                                            कर्मचारी दस्तखत
                                                        </p>
                                                    </div>
                                                    <div style="width:50%;margin-top:20px">
                                                        <p>मिती :</p>
                                                    </div>
                                                </div>
                                                <div style="display:flex; justify-content:space-between;">
                                                    <p style="margin-left:0; margin-bottom: 0; margin-right: 0; padding:0;text-align:left">
                                                        कर्मचारी प्रशासन शाखा <br />
                                                        <span> सिफारिस भएको ..............................</span>&nbsp;&nbsp;&nbsp;&nbsp; <span> सिफारिस नभएको  ..............................</span><br />
                                                        विदा सकिने मिती : ${printDatas.DateTo}
                                                    </p>
                                                </div>
                                                <div style="display:flex; justify-content:space-between;">
                                                    <div style="text-align:center;flex-grow: 5;">
                                                        <p style="margin-left:0; margin-bottom: 0; margin-right: 0; padding:0;text-align:left">
                                                            ............................<br />
                                                            निकटतम माथिल्लो अधिकृत
                                                        </p>
                                                    </div>
                                                    <div style="width:50%;margin-top:20px">
                                                        <p>मिती :</p>
                                                    </div>
                                                </div>
                                                <div style="display:flex; justify-content:space-between;">
                                                    <p style="margin-left:0; margin-bottom: 0; margin-right: 0; padding:0;text-align:left">
                                                        कुनै कुरा भए जनाउने...........................................................................................................<br />
                                                        स्वीकृत :.................................. &nbsp;&nbsp;&nbsp;&nbsp; अस्वीकृत :..................................  &nbsp;&nbsp;&nbsp;&nbsp; विदा सकिने मिति :..................................
                                                    </p>
                                                </div>
                                                <div style="display:flex; justify-content:space-between;">
                                                    <div style="text-align:center;flex-grow: 5;">
                                                        <p style="margin-left:0; margin-bottom: 0; margin-right: 0; padding:0;text-align:left">
                                                            ............................<br />
                                                            स्वीकृत दिने अधिकृत<br />
                                                            पद
                                                        </p>
                                                    </div>
                                                    <div style="width:50%;margin-top:20px">
                                                        <p>मिती :</p>
                                                    </div>
                                                </div>
                                </div>
                            </div>
                            `;
                    $(html).printThis({ importCSS: false });
                });
            }
        });
    },

    download: function (ctx) {
        var fileName = getFinalfilePath(ctx.Attachment);
        window.open(fileName, '_blank');
        //let filePath = getFilePath(fileName);
        //$(ctx).attr({ target: '_blank', href: filePath });
    }
};

$(document).ready(function () {
    leaveApplication.init();
});


