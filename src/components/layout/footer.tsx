export function Footer() {
  return (
    <footer className="bg-card border-t">
      <div className="container mx-auto py-4 text-center text-sm text-muted-foreground">
        <p>
          &copy; {new Date().getFullYear()} CloudWise Optimizer. All rights
          reserved.
        </p>
      </div>
    </footer>
  );
}
