var smsSend = {
    init: function () {
        $(document).on('click', '[data-nav="smsSend"]', function (e) {
            e.preventDefault();
            common.activateNav('[data-nav="smsSend"]');
            common.setTitle(localizer("Send SMS"));
            smsSend.layout();
            smsSend.create();
            
        });
    },
    layout: function () {
        let html =
            `<div class="row sub-module-container">
                <div class="col-md-12">
                    <div class="card-body">
                        <form class="form-smsSend ml-5">
                            <div class="form-row">
                                <div class="row col-md-12">
                                    <div class="col-md-3 mb-3">
                                        <div class="mt-3">
                                            <select class="form-control form-control-sm chosen-select" data-label="${localizer("Select Group")}" id="GroupId"  name="GroupId"></select>
                                        </div>
                                        <div class="mt-3">
                                            <label>${localizer("Other Contacts")}</label>
                                            <input type="text" class="form-control form-control-sm" placeholder="${localizer("Other Contacts")} (,)"  id="AddContact" name="AddContact"/>
                                            <label>* ${localizer("Separate contacts by Comma")} (,)</label>
                                        </div>
                                        <div class="mt-3">
                                            <textarea class="form-control form-control-sm" data-label="${localizer("SMS")}" id="Text" data-req="true" name="Text" rows="4"></textarea>
                                        </div>
                                        <div class="mt-1" style="border-radius:25px; background:#2f47c2; color:white; padding:5px; text-align: center;"><i class="fas fa-exclamation-circle"></i> <label class="rem">160</label> ${localizer('Characters remaining')}.</div>
                                    </div>
                                    <div class="col-md-3 mb-3">
                                        <div class="mt-3">
                                            <label><b>${localizer("SMS Templates")}</b></label>
                                            <textarea class="form-control form-control-sm" rows="10" readonly>Thank you again for your excellent resume.We’re holding a group interview next week. Are you available Monday from 9-11?</textarea>
                                        </div>
                                    </div>
                                </div>
                                <div class="form-group form-footer">
                                    <button type="submit" class="btn btn-sm btn-primary pull-right btn-rounded ladda-button basic-ladda-button" data-style="expand-right">${localizer("Send")}</button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>`;
        common.setWorkspace(html);
    },
    create: function () {
        let frm = $('.form-smsSend')
        common.validateForm(frm);
        $(".chosen-select").chosen({ width: "100%" });

        smsGroup.get(function (response) {
            $('#GroupId').loadList({
                source: response
            });
        });

        $("#Text").on("keyup change", function () {
            let str = $(this).val();
            let count = 0;
            for (var i = 0; i < str.length; i++) {
                if (isDoubleByte(str[i])) {
                    count += 2;
                }
                else
                    count++;
            }
            if (count >= 160) {
                let redStr = "<span style='color:red'>" + (160 - count) + "</span>";
                $(".rem").html(redStr);
                if (count > 160) {
                    str = str.substring(0, 160);
                    $(this).val(str);
                    $(".messageDiv").text($(this).val());
                    let redStr = "<span style='color:red'>0</span>";
                    $(".rem").html(redStr);
                }
            } else {
                let redStr = "<span>" + (160 - count) + "</span>";
                $(".rem").html(redStr);
            }
        });

        function isDoubleByte(str) {
            for (var i = 0, n = str.length; i < n; i++) {
                if (str.charCodeAt(i) > 255) { return true; }
            }
            return false;
        }

        frm.submitForm({
            url: rootPath + 'hrm/setup/sendsms',
            onSuccess: function (response) {
                smsSend.layout();
                smsSend.create();
            }
        });
    }

}
$(document).ready(function () {
    smsSend.init();
});

