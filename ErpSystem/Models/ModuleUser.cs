using Helper;
using System.Data;
using System.Data.SqlClient;

namespace ErpSystem
{
    public class ModuleUser : SystemBase
    {
        private readonly SessionData sessionData;
        public ModuleUser(SystemDatabase db, SessionData sessionData) : base(db)
        {
            this.sessionData = sessionData;
        }
        public object Get(EModule module, bool selected)
        {
            var p = new SqlParameter[3];
            p[0] = new SqlParameter("@module", module.ToString());
            p[1] = new SqlParameter("@currentUser", sessionData.CurrentUser.Id);
            p[2] = new SqlParameter("@selected", selected);
            var result = db.ExecuteScalar(CommandType.StoredProcedure, "sp_Module_User", p);
            return result;
        }

        public DbResponse GrantAndRevoke(EModule module, int[] id)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@module", module.ToString());
            p[1] = new SqlParameter("@id", id.ConvertToJSON());
            return db.ExecuteNonQuery(CommandType.StoredProcedure, "sp_UserModule_save", p);
        }
    }
}
