CREATE TABLE "curriculum_entries" (
	"course_id" uuid NOT NULL,
	"program" text NOT NULL,
	"semester" integer NOT NULL,
	"curriculum_year" integer NOT NULL,
	"official_code" text,
	"source_url" text NOT NULL,
	"category" text NOT NULL,
	CONSTRAINT "curriculum_entries_course_id_program_semester_curriculum_year_pk" PRIMARY KEY("course_id","program","semester","curriculum_year")
);
--> statement-breakpoint
ALTER TABLE "curriculum_entries" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "curriculum_entries" ADD CONSTRAINT "curriculum_entries_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE POLICY "curriculum_read" ON "curriculum_entries" AS PERMISSIVE FOR SELECT TO "authenticated" USING ((select private.is_college_user()));