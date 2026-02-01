var login = {
    init: function () {
        $('.focus-first').focus();
        $('form').on('submit', function () {
            if ($(this).valid()) {
                $(":submit").attr('disabled', true);
                $("a").attr('disabled', true);
            }
        });

        $(document).on('click', "a", function () {
            $('a').attr('disabled', true);
            $(":submit").attr('disabled', true);
        });
    }
};

$(document).ready(function () {
    login.init();
});