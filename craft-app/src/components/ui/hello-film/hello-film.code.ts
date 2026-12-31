/** One line of code around the greeting: what stands before it, and after it. */
export type CodeLine = readonly [before: string, after: string]

/** The lines that run past the selected row. The film starts on `WHEEL_START`. */
export const WHEEL_LINES: readonly CodeLine[] = [
  ['print("', '")'], ['content: "', '";'], ['(format t "', '~%")'], ['println("', '")'], ['puts "', '"'], ['std::cout << "', '";'], ['cat("', '")'], ['title: "', '"'], ['(format t "', '~%")'], ['println("', '")'], ['puts "', '"'], ['content: "', '";'], ['NSLog(@"', '");'], ['print("', '")'], ['alert("', '")'], ['puts "', '"'], ['println!("', '");'], ['printf("', '\\n");'], ["SELECT '", "';"], ['<h1>', '</h1>'], ['echo "', '"'], ['<p>', '</p>'], ['<T>', '</T>'], ['console.log("', '")'], ['main = putStrLn "', '"'], ['IO.puts("', '")'], ['Console.WriteLine("', '");'], ['{ "text": "', '" }'], ['print("', '")'], ['Text("', '")'], ['(println "', '")'], ['disp("', '")'], ['System.out.println("', '");'], ['<h1>{{ "', '" }}</h1>'], ['cat("', '")'], ['puts "', '"'],
]
export const WHEEL_START = 13

export const LEFT_LINES: readonly CodeLine[] = [
  ['print("', '")'], ['<h1>', '</h1>'], ['cat("', '\\n")'], ['putStrLn "', '"'], ['SELECT "', "';"], ['PRINT "', '"'], ['fmt.println("', '");'], ['print_endline "', '";;'], ['io:format("', '~n").'], ['println("', '")'], ['puts "', '"'], ["WriteLn('", "');"], ["write('", "')."], ['DISPLAY "', '".'], ['IO.puts("', '")'], ['document.title = "', '"'], ['print("', '")'], ['std::cout << "', '";'], ['<h1>', '</h1>'], ['alert("', '")'], ['println("', '")'], ["SELECT '", "';"], ['(format t "', '~%")'], ['PRINT "', '"'], ['Write-Output "', '"'], ['title: "', '"'], ['puts "', '"'], ['printfn "', '"'], ['print("', '")'], ['console.log("', '")'], ['{ "text": "', '" }'],
]

export const RIGHT_LINES: readonly CodeLine[] = [
  ['print("', '")'], ['<h1>', '</h1>'], ['cat("', '\\n")'], ['puts "', '"'], ['Console.WriteLine("', '");'], ['console.log("', '");'], ['io:format("', '~n").'], ['<?php echo "', '";'], ['<p>', '</p>'], ['std::cout << "', '";'], ['print *, "', '"'], ['Text("', '")'], ['document.title = "', '"'], ['title: "', '"'], ['println("', '")'], ['printf("', '\\n");'], ['<p>', '</p>'], ['(println "', '")'], ["WriteLn('", "');"], ['Console.WriteLine("', '");'], ['print("', '")'], ['println!("', '");'], ['<h1>{{ "', '" }}</h1>'], ['title: "', '"'], ['main = putStrLn "', '"'], ['cat("', '\\n")'], ['fmt.Println("', '")'], ['echo "', '"'], ['{ "text": "', '" }'], ['NSLog(@"', '");'], ['puts "', '"'],
]

/** The tag on the caret, and the frame from which it names that language. */
export const LANGUAGE_TAGS = [[0, 'py'], [14, 'js'], [30, 'rb'], [38, 'rs'], [45, 'c'], [49, 'sql'], [53, 'html'], [57, 'sh']] as const
