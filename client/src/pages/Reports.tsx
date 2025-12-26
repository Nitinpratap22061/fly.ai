import { Layout } from "@/components/layout-sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download, Share2 } from "lucide-react";

export default function Reports() {
  const reports = [
    { id: 1, name: "Weekly Fleet Analysis", date: "Oct 24, 2023", size: "2.4 MB", type: "PDF" },
    { id: 2, name: "Site Survey: Downtown", date: "Oct 22, 2023", size: "156 MB", type: "ZIP" },
    { id: 3, name: "Incident Report #104", date: "Oct 18, 2023", size: "1.1 MB", type: "PDF" },
    { id: 4, name: "Battery Health Summary", date: "Oct 15, 2023", size: "450 KB", type: "CSV" },
  ];

  return (
    <Layout>
       <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div>
          <h1 className="text-3xl font-display font-bold">Reports & Archives</h1>
          <p className="text-muted-foreground">Access generated flight logs and survey data.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reports.map((report) => (
             <Card key={report.id} className="bg-card/50 backdrop-blur-sm border-border/50 shadow-lg group hover:border-primary/50 transition-all">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-300">
                      <FileText className="h-6 w-6" />
                    </div>
                    <span className="text-xs font-mono bg-muted px-2 py-1 rounded text-muted-foreground">{report.type}</span>
                  </div>
                  
                  <h3 className="font-bold text-lg mb-1">{report.name}</h3>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-6">
                    <span>{report.date}</span>
                    <span>•</span>
                    <span>{report.size}</span>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1 border-border/50 hover:bg-muted">
                      <Share2 className="w-4 h-4 mr-2" /> Share
                    </Button>
                     <Button className="flex-1 bg-primary/10 text-primary hover:bg-primary hover:text-white border-0 shadow-none hover:shadow-lg hover:shadow-primary/20 transition-all">
                      <Download className="w-4 h-4 mr-2" /> Download
                    </Button>
                  </div>
                </CardContent>
             </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
}
