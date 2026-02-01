using Helper;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;

namespace ErpSystem
{
    public class ModuleDto{
        public int Id { get; set; }
        public string Area { get; set; }
        public string Name { get; set; }
        public string DisplayName { get; set; }
        public bool InHouse { get; set; }

    }
    public class Module : SystemBase
    {
        public Module(SystemDatabase db):base(db)
        {
            
        }

        //public int Id { get; set; }
        //public string Area { get; set; }
        //public string Name { get; set; }
        //public string DisplayName { get; set; }
        //public bool InHouse { get; set; }

        public IList<ModuleDto> Get()
        {
            var q = "Select * from Module Order by DisplayOrder;";
            return db.ExecuteDataTable(System.Data.CommandType.Text, q).TransformToDIList<ModuleDto>((new ModuleDto()));
        }

        public object GetModuleAdmin()
        {
            return db.ExecuteScalar(CommandType.StoredProcedure, "sp_ModuleAdmin_Get");
        }

        public DbResponse SetModuleAdmin(int moduleId, int? employeeId)
        {
            var p = new SqlParameter[2];
            p[0] = new SqlParameter("@moduleId", moduleId);
            p[1] = new SqlParameter("@employeeId", employeeId);
            return db.ExecuteNonQuery(CommandType.StoredProcedure, "sp_ModuleAdmin_save", p);

        }
    }
}
