var thoughtPosting = {
    data: [],
    init: function () {
        $(document).on('click', '[data-nav="thought-posting"]', function (e) {
            e.preventDefault();
            thoughtPosting.create();
            
        });
    },
    create: function (data) {
        let _confirm = $.confirm({
            closeIcon: true,
            type: 'purple',
            escapeKey: 'btnClose',
            columnClass: 'col-md-6',
            title: (data ? localizer("Edit Thought Posting") : localizer("Create Thought Posting")),
            content: function () {
                let html = ``;
                {
                    html =
                        `<div class="row col-md-12">
                            <div class="col-md-12">
                                <form class="form-thoughtPosting">
                                    <input type="hidden" name="Id" id="Id" data-val="true">
                                    <div class="form-group">
                                        <input type="text" class="form-control form-control-sm" data-req="true" data-label="${localizer('Title')}" id="Title" name="Title" data-req="true"/>
                                    </div>
                                    <div class="form-group">
                                        <textarea class="form-control form-control-sm" data-label="${localizer("Description")}" id="Description" name="Description" data-req="true"></textarea>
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
                showLoader();
                let frm = _confirm.$content.find('.form-thoughtPosting');
                common.validateForm(frm);
                if (data) {
                    common.populateData(frm, data);                    
                }
                hideLoader();
            },
            onContentReady: function () {
                thoughtPosting.popup = _confirm.$content;
                let frm = _confirm.$content.find('.form-thoughtPosting');
                common.validateForm(frm);
                frm.submitForm({
                    url: rootPath + 'hrm/announcement/postthought',
                    onSuccess: function (response) {
                        common.validateResponse(response);
                        common.parseResponse(response, function (response) {
                            _confirm.close();
                            thoughtPostingList.layout();
                            thoughtPostingList.get(function () {
                                thoughtPostingList.print();
                            });
                        });
                    }
                });
            }
        });
    }
};
$(document).ready(function () {
    thoughtPosting.init();
});