using Helper;
using System.Collections.Generic;
using System.Data.SqlClient;

namespace Admin.Models
{
    public class ModuleAdminList : AdminBase
    {
        public ModuleAdminList(AdminDatabase db) : base(db)
        {

        }

        public int ModuleId { get; set; }
        public string Module { get; set; }
        public int? ModuleAdmin { get; set; }
        public string Employee { get; set; }

        public IList<ModuleAdminList> Get(int? moduleId = null)
        {
            var p = new SqlParameter[1];
            p[0] = new SqlParameter("@moduleId", moduleId);
            return db.ExecuteDataTable(System.Data.CommandType.StoredProcedure, "sp_ModuleAdmin_Get", p).TransformToDIList<ModuleAdminList>();
        }
    }
}
