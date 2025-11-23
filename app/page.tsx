import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function Home() {
  return (
    <main className="container flex min-h-screen flex-col items-center justify-center gap-8 py-24">
      <div className="flex w-full max-w-sm flex-col gap-4">
        <div className="flex items-center justify-between">
           <h1 className="text-3xl font-bold">LoopAI CRM</h1>
           <ThemeToggle />
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Design System</CardTitle>
            <CardDescription>
              Shadcn/UI components are ready.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              This card uses the new <code>rounded-2xl</code> (large) radius and semantic colors.
            </p>
          </CardContent>
          <CardFooter>
            <Button>Action</Button>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
