var moduleAdmin = {
    init: function () {
        $(document).on('click', '[data-nav="module-admin"]', function () {
            $.ajax({
                url: '/admin/home/getmoduleadmin',
                success: function (result) {
                    if (!result)
                        return false;
                    common.validateResponse(result);
                    result = $(JSON.parse(result.Response))[0];
                    var html = '';
                    html += '<div class="row">';
                    html += '<div class="col-md-12 mb-3">';
                    html += '<div class="card text-left">';
                    html += '<div class="card-body">';
                    html += '<div class="table-responsive">';
                    html += '<table class="table">';
                    html += '<thead>';
                    html += '<tr>';
                    html += '<th>Module</th>';
                    html += '<th>Administrator</th>';
                    html += '</tr>';
                    html += '</thead>';
                    html += '<tbody>';
                    $.each(result.Modules, function () {
                        let moduleAdmin = this.ModuleAdmin;
                        html += '<tr>';
                        html += '<td>' + this.Module + '</td>';
                        html += '<td>';
                        html += '<select class="form-control" data-module="' + this.ModuleId + '" onchange="moduleAdmin.setAdmin(this)">';
                        html += '<option value="">[[[Select]]]</option>';
                        $.each(result.Employees, function () {
                            let sleted = moduleAdmin === this.Id ? 'selected' : null;
                            html += '<option  value="' + this.Id + '" ' + sleted + ' >' + this.Name + '</option>';
                        });
                        html += '</select>';
                        html += '</td>';
                        html += '</tr>';
                    });
                    html += '</tbody>';
                    html += '</table>';
                    html += '</div>';
                    html += '</div>';
                    html += '</div>';
                    html += '</div>';
                    html += '</div>';
                    $('[work-space]').html(html);
                }
            });
        });
    },

    setAdmin: function (ctx) {
        $.ajax({
            url: '/admin/home/setmoduleadmin',
            type: 'post',
            data: { moduleId: $(ctx).attr('data-module'), employeeId: $(ctx).val() }
        });
    }
};

$(document).ready(function () {
    moduleAdmin.init();
});
